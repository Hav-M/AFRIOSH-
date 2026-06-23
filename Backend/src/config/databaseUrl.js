const fs = require('fs');
const path = require('path');

require('dotenv').config();

function buildDatabaseUrl() {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const host = process.env.DB_HOST || 'localhost';
  const port = process.env.DB_PORT || '3306';
  const user = encodeURIComponent(process.env.DB_USER || 'root');
  const password = encodeURIComponent(process.env.DB_PASSWORD || '');
  const database = process.env.DB_NAME || 'afriosh';

  return `mysql://${user}:${password}@${host}:${port}/${database}`;
}

function ensureDatabaseUrl() {
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = buildDatabaseUrl();
  }
}

function appendDatabaseUrlToEnv() {
  ensureDatabaseUrl();
  const envPath = path.join(__dirname, '../../.env');
  if (!fs.existsSync(envPath)) return;

  let content = fs.readFileSync(envPath, 'utf8');
  if (content.includes('DATABASE_URL=')) return;

  const url = process.env.DATABASE_URL;
  fs.appendFileSync(envPath, `\nDATABASE_URL="${url}"\n`);
}

module.exports = {
  buildDatabaseUrl,
  ensureDatabaseUrl,
  appendDatabaseUrlToEnv,
};
