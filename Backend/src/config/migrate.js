const { pool } = require('./db');

async function ensureUsersLastLoginColumn() {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS columnCount
     FROM information_schema.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'users'
       AND COLUMN_NAME = 'last_login_at'`
  );

  if (rows[0]?.columnCount === 0) {
    await pool.query(
      'ALTER TABLE users ADD COLUMN last_login_at TIMESTAMP NULL DEFAULT NULL AFTER role'
    );
  }
}

async function runMigrations() {
  await ensureUsersLastLoginColumn();
}

module.exports = {
  runMigrations,
};