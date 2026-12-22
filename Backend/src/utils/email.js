// Gmail-first mailer (nodemailer). Set GMAIL_USER + GMAIL_APP_PASSWORD in .env.
//
// Gmail defaults: smtp.gmail.com:587 (STARTTLS) or service: 'gmail'
// Optional: MAIL_FROM_NAME, MAIL_FROM, APP_URL (used in enrollment templates)
// Optional on a developer's computer only: MAIL_TEST_REDIRECT (test mode).
const { getMailTestRedirect } = require('../config/env');

let transporter;
let lastConfigKey = null;

function resolveSmtpConfig() {
  const user = (process.env.GMAIL_USER || process.env.SMTP_USER || '').trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS || '').trim();

  if (!user || !pass) return null;

  const useGmail = !process.env.SMTP_HOST || process.env.SMTP_HOST === 'smtp.gmail.com';
  const host = (process.env.SMTP_HOST || 'smtp.gmail.com').trim();
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return {
    useGmail,
    host,
    port,
    secure,
    auth: { user, pass: pass.replace(/\s/g, '') },
  };
}

function configKey(config) {
  if (!config) return '';
  return `${config.auth.user}:${config.host}:${config.port}`;
}

function getTransporter() {
  const config = resolveSmtpConfig();
  const key = configKey(config);

  if (!config) {
    transporter = undefined;
    lastConfigKey = null;
    return undefined;
  }

  if (transporter && lastConfigKey === key) return transporter;

  try {
    // eslint-disable-next-line global-require
    const nodemailer = require('nodemailer');
    transporter = config.useGmail
      ? nodemailer.createTransport({
          service: 'gmail',
          auth: config.auth,
        })
      : nodemailer.createTransport({
          host: config.host,
          port: config.port,
          secure: config.secure,
          requireTLS: config.port === 587,
          auth: config.auth,
        });
    lastConfigKey = key;
  } catch (err) {
    console.error('[email] Failed to create transporter:', err.message);
    transporter = undefined;
    lastConfigKey = null;
  }
  return transporter;
}

async function verifyEmailConfig() {
  const config = resolveSmtpConfig();
  if (!config) {
    console.log('[email] Gmail not configured — set GMAIL_USER and GMAIL_APP_PASSWORD in .env (emails will log to console only)');
    return false;
  }
  const t = getTransporter();
  if (!t) {
    console.warn('[email] Could not initialize mail transporter');
    return false;
  }
  try {
    await t.verify();
    console.log(`[email] Gmail ready — sending as ${config.auth.user}`);
    return true;
  } catch (err) {
    console.error(`[email] Gmail verification failed for ${config.auth.user}:`, err.message);
    return false;
  }
}

// attachments (optional): [{ filename, content: Buffer, contentType }]
async function sendMail({ to, subject, text, html, attachments }) {
  const t = getTransporter();
  const fromName = process.env.MAIL_FROM_NAME || 'Afriosh';
  const fromAddress = (process.env.MAIL_FROM || process.env.GMAIL_USER || process.env.SMTP_USER || '').trim()
    || 'no-reply@afriosh.com';
  const from = fromAddress.includes('<') ? fromAddress : `${fromName} <${fromAddress}>`;

  // Test mode: deliver to the tester instead, and show who it was meant for.
  const testRedirect = getMailTestRedirect();
  if (testRedirect) {
    console.log(`[email:test-mode] Meant for ${to} → sending to tester ${testRedirect} instead`);
    subject = `[TEST, meant for ${to}] ${subject}`;
    to = testRedirect;
  }

  const attachmentNames = (attachments || []).map((a) => a.filename).join(', ');

  if (!t) {
    // eslint-disable-next-line no-console
    console.log(`[email:skipped] Email not set up — not sent | Subject: ${subject}${attachmentNames ? ` | Attachments: ${attachmentNames}` : ''}`);
    // Only on a developer's computer: show the email text (it can contain
    // secret links such as password resets, so never log it on the live site).
    if (text && process.env.NODE_ENV !== 'production') console.log(`(dev only) would send to ${to}:\n${text}`);
    return { delivered: false, reason: 'not_configured' };
  }

  try {
    const info = await t.sendMail({
      from,
      to,
      subject,
      text,
      html: html || undefined,
      attachments: attachments && attachments.length ? attachments : undefined,
    });
    console.log(`[email:sent] To: ${to} | Subject: ${subject} | id: ${info.messageId || 'ok'}`);
    return { delivered: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[email:failed] To: ${to} | Subject: ${subject} | ${err.message}`);
    return { delivered: false, error: err.message };
  }
}

module.exports = { sendMail, getTransporter, resolveSmtpConfig, verifyEmailConfig };
