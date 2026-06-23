// Startup environment validation — fail fast with a clear message instead of
// crashing lazily (or, worse, running with an insecure/placeholder secret).

const PLACEHOLDER_SECRET = 'replace-with-a-long-random-secret';
const MIN_SECRET_LENGTH = 32;

const REQUIRED = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];

function validateEnv() {
  const errors = [];

  for (const key of REQUIRED) {
    if (!process.env[key] || String(process.env[key]).trim() === '') {
      errors.push(`Missing required environment variable: ${key}`);
    }
  }

  const secret = process.env.JWT_SECRET || '';
  if (secret === PLACEHOLDER_SECRET) {
    errors.push('JWT_SECRET is still the example placeholder. Generate a real secret.');
  } else if (secret && secret.length < MIN_SECRET_LENGTH) {
    errors.push(`JWT_SECRET is too short (min ${MIN_SECRET_LENGTH} characters).`);
  }

  if (errors.length) {
    console.error('\n[config] Invalid environment configuration:');
    errors.forEach((e) => console.error(`  - ${e}`));
    console.error(
      '\nTip: generate a secret with: node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64\'))"\n'
    );
    process.exit(1);
  }
}

// Parse the CORS allowlist once; falls back to common local dev origins.
function getCorsOrigins() {
  const raw = process.env.CORS_ORIGINS;
  if (!raw || !raw.trim()) {
    return [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:3000',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      'http://127.0.0.1:3000',
    ];
  }
  return raw
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
}

module.exports = {
  validateEnv,
  getCorsOrigins,
};
