const { execSync } = require('child_process');
const path = require('path');

const { ensureDatabaseUrl, appendDatabaseUrlToEnv } = require('./databaseUrl');
const { runMigrations } = require('./migrate');

async function runPrismaMigrations() {
  ensureDatabaseUrl();
  appendDatabaseUrlToEnv();

  const backendRoot = path.join(__dirname, '../..');

  try {
    execSync('npx prisma migrate deploy', {
      cwd: backendRoot,
      stdio: 'inherit',
      env: process.env,
    });
  } catch (error) {
    console.error('[migrate] prisma migrate deploy failed');
    throw error;
  }

  try {
    await runMigrations();
  } catch (error) {
    console.error('[migrate] legacy SQL migrations failed');
    throw error;
  }
}
module.exports = { runPrismaMigrations };
