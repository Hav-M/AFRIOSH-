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

  // Live site: links in emails (password reset, bookings) must point to the
  // real website address, never to localhost.
  if (process.env.NODE_ENV === 'production') {
    const appUrl = (process.env.APP_URL || '').trim();
    if (!appUrl) {
      errors.push('APP_URL is required in production (the public website address, e.g. https://afriosh.com).');
    } else if (!/^https?:\/\//i.test(appUrl) || /localhost|127\.0\.0\.1/i.test(appUrl)) {
      errors.push('APP_URL must be the public website address (e.g. https://afriosh.com), not localhost.');
    }
  }

  // Email test mode sends every email to one tester address. It must never be
  // left on for the live site, where real people should get their emails.
  const testRedirect = (process.env.MAIL_TEST_REDIRECT || '').trim();
  if (testRedirect) {
    if (process.env.NODE_ENV === 'production') {
      errors.push('MAIL_TEST_REDIRECT (email test mode) must not be set on the live site. Remove it from .env.');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testRedirect)) {
      errors.push('MAIL_TEST_REDIRECT must be one email address (your own), e.g. you@example.com.');
    }
  }

  // QR codes on certificates must always open the live website, never a
  // test or local address, so this is checked on every computer.
  const certUrl = (process.env.CERTIFICATE_PUBLIC_URL || '').trim();
  if (certUrl && (!/^https:\/\//i.test(certUrl) || /localhost|127\.0\.0\.1/i.test(certUrl))) {
    errors.push('CERTIFICATE_PUBLIC_URL must be the live website address starting with https:// (e.g. https://afriosh.com).');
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

// The website address used in email links. One setting for every email.
function getAppUrl() {
  const raw = (process.env.APP_URL || process.env.FRONTEND_URL || 'http://localhost:5173').trim();
  return raw.replace(/\/+$/, '');
}

// Email test mode: the one address every email goes to instead of its real
// recipient, or null when test mode is off. Always off on the live site.
function getMailTestRedirect() {
  if (process.env.NODE_ENV === 'production') return null;
  const address = (process.env.MAIL_TEST_REDIRECT || '').trim();
  return address || null;
}

// The live website address QR codes point to. Deliberately separate from
// APP_URL (which is localhost on a developer's computer).
function getCertificatePublicUrl() {
  const raw = (process.env.CERTIFICATE_PUBLIC_URL || 'https://afriosh.com').trim();
  return raw.replace(/\/+$/, '');
}

module.exports = {
  validateEnv,
  getCorsOrigins,
  getAppUrl,
  getMailTestRedirect,
  getCertificatePublicUrl,
};
