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

// Adds middle_name to any table that holds a person's first/last name.
async function ensureMiddleNameColumn(tableName) {
  if (!(await tableExists(tableName))) return;
  if (!(await columnExists(tableName, 'middle_name'))) {
    await pool.query(
      `ALTER TABLE ${tableName} ADD COLUMN middle_name VARCHAR(100) NULL AFTER first_name`
    );
  }
}

// Middle name on user accounts.
async function ensureUserMiddleNameColumn() {
  await ensureMiddleNameColumn('users');
}

// Removes the seat concept from sessions and enrollments (status is kept and
// managed manually by admins). Also adds middle_name to enrollments.
async function ensureSeatColumnsRemoved() {
  if (await tableExists('training_sessions')) {
    if (await columnExists('training_sessions', 'seats_reserved')) {
      await pool.query('ALTER TABLE training_sessions DROP COLUMN seats_reserved');
    }
    if (await columnExists('training_sessions', 'max_seats')) {
      await pool.query('ALTER TABLE training_sessions DROP COLUMN max_seats');
    }
  }
  if (await tableExists('training_enrollments')) {
    await ensureMiddleNameColumn('training_enrollments');
    if (await columnExists('training_enrollments', 'assigned_seat')) {
      await pool.query('ALTER TABLE training_enrollments DROP COLUMN assigned_seat');
    }
  }
}

// Consultancy inquiries: middle name + a location (required at the app layer).
async function ensureConsultingInquiryColumns() {
  if (!(await tableExists('consulting_inquiries'))) return;
  await ensureMiddleNameColumn('consulting_inquiries');
  if (!(await columnExists('consulting_inquiries', 'location'))) {
    await pool.query(
      'ALTER TABLE consulting_inquiries ADD COLUMN location VARCHAR(255) NULL AFTER role_title'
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

async function ensureCatalogTables() {
  if (await tableExists('catalog_services')) {
    return;
  }
  await applySqlFile('../../database/catalog_schema.sql');
}

// Seeds the public catalog from the committed catalog_seed.json (generated from
// the original frontend constants). Only seeds when a table is empty.
async function seedCatalog() {
  const seedPath = path.join(__dirname, '../../database/catalog_seed.json');
  let seed;
  try {
    seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
  } catch {
    return;
  }

  const [svc] = await pool.query('SELECT COUNT(*) AS n FROM catalog_services');
  if (Number(svc[0].n) === 0 && Array.isArray(seed.services)) {
    for (const s of seed.services) {
      await pool.query(
        `INSERT INTO catalog_services
          (slug, type, title, title_lines, image_url, show_hazard_icon, tagline, duration, format, level,
           certificate, language, target_audience, delivery_modes, key_points, overview, objectives, modules, includes, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          s.slug, s.type, s.title,
          s.titleLines ? JSON.stringify(s.titleLines) : null,
          s.imageUrl, s.showHazardIcon ? 1 : 0, s.tagline, s.duration, s.format, s.level,
          s.certificate, s.language, s.targetAudience,
          JSON.stringify(s.deliveryModes || []),
          JSON.stringify(s.keyPoints || []),
          JSON.stringify(s.overview || []),
          JSON.stringify(s.objectives || []),
          JSON.stringify(s.modules || []),
          JSON.stringify(s.includes || []),
          s.sortOrder || 0,
        ]
      );
    }
  }

  const [ppe] = await pool.query('SELECT COUNT(*) AS n FROM ppe_products');
  if (Number(ppe[0].n) === 0 && Array.isArray(seed.ppe)) {
    for (const p of seed.ppe) {
      await pool.query(
        `INSERT INTO ppe_products
          (slug, category, name, subtitle, standard, description, image_url, specs, featured, in_stock, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.slug, p.category, p.name, p.subtitle, p.standard, p.description, p.imageUrl,
          JSON.stringify(p.specs || []), p.featured ? 1 : 0, p.inStock !== false ? 1 : 0, p.sortOrder || 0,
        ]
      );
    }
  }
}

// Adds admin lifecycle columns (status/admin_notes/reviewed_by/reviewed_at/updated_at)
// to the public submission tables on existing DBs. Fresh DBs already have them from
// the schema files, so each add is guarded and a no-op there.
async function ensureSubmissionColumns() {
  const tables = [
    'contact_messages',
    'networking_job_seekers',
    'networking_recruiters',
    'consulting_inquiries',
    'ppe_inquiries',
  ];
  for (const t of tables) {
    if (!(await tableExists(t))) continue;
    if (!(await columnExists(t, 'status'))) {
      await pool.query(
        `ALTER TABLE ${t} ADD COLUMN status ENUM('new','reviewed','contacted','archived') NOT NULL DEFAULT 'new'`
      );
    }
    if (!(await columnExists(t, 'admin_notes'))) {
      await pool.query(`ALTER TABLE ${t} ADD COLUMN admin_notes TEXT NULL`);
    }
    if (!(await columnExists(t, 'reviewed_by'))) {
      await pool.query(`ALTER TABLE ${t} ADD COLUMN reviewed_by INT UNSIGNED NULL`);
    }
    if (!(await columnExists(t, 'reviewed_at'))) {
      await pool.query(`ALTER TABLE ${t} ADD COLUMN reviewed_at TIMESTAMP NULL DEFAULT NULL`);
    }
    if (!(await columnExists(t, 'updated_at'))) {
      await pool.query(
        `ALTER TABLE ${t} ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`
      );
    }
    const statusIdx = `idx_${t}_status`;
    if (!(await indexExists(t, statusIdx))) {
      await pool.query(`CREATE INDEX ${statusIdx} ON ${t} (status)`);
    }
  }
}

// Account columns for the unified user model: is_active (deactivate without
// deleting) and an optional profile phone. Guarded for existing DBs.
async function ensureUserAccountColumns() {
  if (!(await tableExists('users'))) return;
  if (!(await columnExists('users', 'is_active'))) {
    await pool.query("ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER role");
  }
  if (!(await columnExists('users', 'phone'))) {
    await pool.query('ALTER TABLE users ADD COLUMN phone VARCHAR(40) NULL AFTER email');
  }
}

// Single-use, hashed, expiring tokens backing the forgot/reset-password flow.
async function ensurePasswordResetTable() {
  if (await tableExists('password_reset_tokens')) return;
  await pool.query(`
    CREATE TABLE password_reset_tokens (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      user_id INT UNSIGNED NOT NULL,
      token_hash CHAR(64) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used_at TIMESTAMP NULL DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uniq_prt_token (token_hash),
      KEY idx_prt_user (user_id),
      CONSTRAINT fk_prt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
}

// Optional link from each public submission to the account that created it, so a
// logged-in user can see their own enrollments/enquiries. NULL for guest/legacy
// submissions. (Authoritative here — applied to fresh and existing DBs alike.)
async function ensureSubmissionUserLinks() {
  const tables = [
    'training_enrollments',
    'consulting_inquiries',
    'ppe_inquiries',
    'contact_messages',
    'networking_job_seekers',
    'networking_recruiters',
  ];
  for (const t of tables) {
    if (!(await tableExists(t))) continue;
    if (!(await columnExists(t, 'user_id'))) {
      await pool.query(`ALTER TABLE ${t} ADD COLUMN user_id INT UNSIGNED NULL`);
    }
    const idx = `idx_${t}_user`;
    if (!(await indexExists(t, idx))) {
      await pool.query(`CREATE INDEX ${idx} ON ${t} (user_id)`);
    }
  }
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
      `INSERT INTO training_sessions (course_id, starts_at, ends_at, location, status)
       VALUES (?, ?, ?, ?, 'open')`,
      [courseId, startsAt, endsAt, 'Addis Ababa — Training Center']
    );
  }
}

async function runMigrations() {
  await ensureCoreTables();        // users + contact_messages first (FKs depend on users)
  await ensureUsersLastLoginColumn();
  await ensureUserAccountColumns();
  await ensureUserMiddleNameColumn();
  await ensureContactColumns();
  await ensureTrainingTables();
  await seedTrainingCourses();
  await ensureSeatColumnsRemoved();
  await ensureNetworkingTables();
  await ensureInquiryTables();
  await ensureConsultingInquiryColumns();
  await ensureSubmissionColumns();
  await ensureSubmissionUserLinks();
  await ensurePasswordResetTable();
  await ensureCatalogTables();
  await seedCatalog();
  await ensureIndexes();
}

module.exports = {
  runMigrations,
};
