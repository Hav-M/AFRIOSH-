const fs = require('fs');
const path = require('path');

const { pool } = require('./db');

async function columnExists(tableName, columnName) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS columnCount
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND COLUMN_NAME = ?`,
    [tableName, columnName]
  );
  return rows[0]?.columnCount > 0;
}

async function tableExists(tableName) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS tableCount
     FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?`,
    [tableName]
  );
  return rows[0]?.tableCount > 0;
}

async function indexExists(tableName, indexName) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS indexCount
     FROM information_schema.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = ?
       AND INDEX_NAME = ?`,
    [tableName, indexName]
  );
  return rows[0]?.indexCount > 0;
}

// Legacy DBs (created before last_login_at existed) get the column added.
// Fresh DBs already have it from core_schema.sql, so this is a no-op there.
async function ensureUsersLastLoginColumn() {
  if (!(await tableExists('users'))) return;
  if (!(await columnExists('users', 'last_login_at'))) {
    await pool.query(
      'ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP NULL DEFAULT NULL AFTER role'
    );
  }
}

async function ensureContactColumns() {
  if (!(await tableExists('contact_messages'))) return;
  if (!(await columnExists('contact_messages', 'phone'))) {
    await pool.query(
      'ALTER TABLE contact_messages ADD COLUMN phone VARCHAR(40) NULL AFTER email'
    );
  }
  if (!(await columnExists('contact_messages', 'company'))) {
    await pool.query(
      'ALTER TABLE contact_messages ADD COLUMN company VARCHAR(200) NULL AFTER phone'
    );
  }
}

async function applySqlFile(relativePath) {
  const sqlPath = path.join(__dirname, relativePath);
  const sql = fs.readFileSync(sqlPath, 'utf8');
  const statements = sql
    .split('\n')
    .filter((line) => !line.trim().startsWith('--')) // drop full-line comments first
    .join('\n')
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const statement of statements) {
    await pool.query(statement);
  }
}

async function ensureCoreTables() {
  if (await tableExists('users')) {
    return;
  }

  await applySqlFile('../../database/core_schema.sql');
}

async function ensureTrainingTables() {
  if (await tableExists('training_courses')) {
    return;
  }

  await applySqlFile('../../database/training_schema.sql');
}

async function ensureNetworkingTables() {
  if (await tableExists('networking_job_seekers')) {
    return;
  }

  await applySqlFile('../../database/networking_schema.sql');
}

async function ensureInquiryTables() {
  if (await tableExists('consulting_inquiries')) {
    return;
  }

  await applySqlFile('../../database/inquiries_schema.sql');
}

// Add indexes that back the hottest admin query/sort patterns. Idempotent:
// each index is created only if absent (MySQL has no CREATE INDEX IF NOT EXISTS).
async function ensureIndexes() {
  const indexes = [
    { table: 'training_enrollments', name: 'idx_enr_status_created', columns: '(status, created_at)' },
    { table: 'training_enrollments', name: 'idx_enr_created', columns: '(created_at)' },
    { table: 'training_sessions', name: 'idx_sess_status_starts', columns: '(status, starts_at)' },
  ];

  for (const idx of indexes) {
    if (!(await tableExists(idx.table))) continue;
    if (!(await indexExists(idx.table, idx.name))) {
      await pool.query(`CREATE INDEX ${idx.name} ON ${idx.table} ${idx.columns}`);
    }
  }
}

const SEED_COURSES = [
  { slug: 'hazard', title: 'HAZARD IDENTIFICATION AND RISK MANAGEMENT', category: 'Safety', duration: '3 days', price: 8500, days: 3 },
  { slug: 'fire-safety', title: 'FIRE SAFETY', category: 'Safety', duration: '2 days', price: 6500, days: 2 },
  { slug: 'work-heights', title: 'WORK AT HEIGHTS', category: 'Safety', duration: '2 days', price: 7200, days: 2 },
  { slug: 'confined-space', title: 'CONFINED SPACE ENTRY', category: 'Safety', duration: '3 days', price: 9000, days: 3 },
  { slug: 'ohs-system', title: 'OH&S MANAGEMENT SYSTEM', category: 'Management', duration: '4 days', price: 12000, days: 4 },
  { slug: 'evacuation', title: 'EMERGENCY EVACUATION PROCEDURES', category: 'Emergency', duration: '1 day', price: 4500, days: 1 },
  { slug: 'incident', title: 'INCIDENT INVESTIGATION', category: 'Safety', duration: '2 days', price: 6800, days: 2 },
];

async function seedTrainingCourses() {
  for (let i = 0; i < SEED_COURSES.length; i += 1) {
    const c = SEED_COURSES[i];
    const [existing] = await pool.query('SELECT id FROM training_courses WHERE slug = ? LIMIT 1', [c.slug]);

    let courseId = existing[0]?.id;
    if (!courseId) {
      const [result] = await pool.query(
        `INSERT INTO training_courses
          (slug, title, category, duration_label, price_amount, sort_order)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [c.slug, c.title, c.category, c.duration, c.price, i + 1]
      );
      courseId = result.insertId;
    }

    const [sessionRows] = await pool.query(
      `SELECT id FROM training_sessions
       WHERE course_id = ? AND starts_at > NOW() AND status = 'open'
       LIMIT 1`,
      [courseId]
    );

    if (sessionRows.length > 0) {
      continue;
    }

    const startsAt = new Date();
    startsAt.setDate(startsAt.getDate() + 14 + i * 7);
    startsAt.setHours(9, 0, 0, 0);

    const endsAt = new Date(startsAt);
    endsAt.setDate(endsAt.getDate() + c.days);

    await pool.query(
      `INSERT INTO training_sessions (course_id, starts_at, ends_at, location, max_seats, status)
       VALUES (?, ?, ?, ?, ?, 'open')`,
      [courseId, startsAt, endsAt, 'Addis Ababa — Training Center', 25]
    );
  }
}

async function runMigrations() {
  await ensureCoreTables();        // users + contact_messages first (FKs depend on users)
  await ensureUsersLastLoginColumn();
  await ensureContactColumns();
  await ensureTrainingTables();
  await seedTrainingCourses();
  await ensureNetworkingTables();
  await ensureInquiryTables();
  await ensureIndexes();
}

module.exports = {
  runMigrations,
};
