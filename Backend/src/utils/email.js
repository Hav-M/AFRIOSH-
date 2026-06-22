// Dependency-optional mailer. If SMTP_* env vars are set AND the optional
// `nodemailer` package is installed, real email is sent. Otherwise the message
// (including any action link) is logged to the server console, so flows like
// password reset stay usable in development without external infrastructure.
//
// To enable real delivery in production:
//   npm i nodemailer
//   set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and (optionally) MAIL_FROM
let transporter;
let triedInit = false;

function getTransporter() {
  if (triedInit) return transporter;
  triedInit = true;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return undefined;
  try {
    // eslint-disable-next-line global-require
    const nodemailer = require('nodemailer');
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT) || 587,
      secure: Number(SMTP_PORT) === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  } catch {
    transporter = undefined; // package not installed — fall back to console
  }
  return transporter;
}

async function sendMail({ to, subject, text, html }) {
  const t = getTransporter();
  const from = process.env.MAIL_FROM || 'Afriosh <no-reply@afriosh.com>';
  if (!t) {
    // eslint-disable-next-line no-console
    console.log(`\n[email:fallback] To: ${to}\nSubject: ${subject}\n${text || html || ''}\n`);
    return { delivered: false };
  }
  await t.sendMail({ from, to, subject, text, html });
  return { delivered: true };
}

module.exports = { sendMail };
