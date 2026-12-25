// Site-wide settings the admin edits from the dashboard (stored in app_settings).
// A setting that was never saved uses its default below, so a fresh database
// works without any setup step.
const { prisma } = require('../lib/prisma');

const NOT_PASSED_BODY = `Dear {{trainee_name}},

Thank you for taking part in {{training_name}}, held at {{location}} on {{training_date}}. We appreciate the time and effort you gave to the training.

After reviewing your results, we regret to inform you that you did not meet the requirements to pass on this occasion. We are therefore unable to issue a certificate for this training.

We understand that this may be disappointing. If you have any questions about your result or would like to know what options are available to you, please contact us at {{contact_email}}.

We wish you every success and hope to welcome you again.

Kind regards,
{{company_name}}`;

const CERTIFICATE_BODY = `Dear {{trainee_name}},

Congratulations on successfully completing {{training_name}}, held at {{location}} on {{training_date}}.

Please find your certificate attached (certificate number {{certificate_number}}). Its authenticity can be checked at any time by scanning the QR code on the certificate or by visiting: {{verification_link}}

If you have any questions, please contact us at {{contact_email}}.

Kind regards,
{{company_name}}`;

const DEFAULTS = {
  'certificate.signatureImage': '', // path inside uploads/, set when the admin uploads it
  'certificate.designImage': '', // uploaded certificate design; empty = the built-in design
  'certificate.wording': '', // JSON of the fixed texts the admin changed; empty = all original
  'certificate.signatureName': 'Moges Temma',
  'certificate.signatureTitle': 'General Manager, Afriosh',
  'certificate.contactEmail': 'info@afriosh.com',
  'certificate.companyName': 'Afriosh',
  'email.certificate.subject': 'Your certificate for {{training_name}}',
  'email.certificate.body': CERTIFICATE_BODY,
  'email.notPassed.subject': 'Your result for {{training_name}}',
  'email.notPassed.body': NOT_PASSED_BODY,
};

// The placeholders each email may use. Anything else is refused when saving.
const EMAIL_PLACEHOLDERS = {
  certificate: [
    'trainee_name', 'training_name', 'location', 'training_date',
    'certificate_number', 'verification_link', 'contact_email', 'company_name',
  ],
  notPassed: [
    'trainee_name', 'training_name', 'location', 'training_date',
    'contact_email', 'company_name',
  ],
};

const isKnownKey = (key) => Object.prototype.hasOwnProperty.call(DEFAULTS, key);

// Returns { key: value } for the given keys (all known keys when omitted).
async function getSettings(keys = Object.keys(DEFAULTS)) {
  const unknown = keys.filter((k) => !isKnownKey(k));
  if (unknown.length) throw new Error(`Unknown setting: ${unknown.join(', ')}`);

  const rows = await prisma.appSetting.findMany({ where: { key: { in: keys } } });
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(keys.map((k) => [k, k in saved ? saved[k] : DEFAULTS[k]]));
}

async function getSetting(key) {
  return (await getSettings([key]))[key];
}

// Saves several settings at once; userId is recorded as the last editor.
async function saveSettings(values, userId) {
  const entries = Object.entries(values);
  const unknown = entries.map(([k]) => k).filter((k) => !isKnownKey(k));
  if (unknown.length) throw new Error(`Unknown setting: ${unknown.join(', ')}`);

  await prisma.$transaction(
    entries.map(([key, value]) =>
      prisma.appSetting.upsert({
        where: { key },
        create: { key, value: String(value ?? ''), updatedById: userId ?? null },
        update: { value: String(value ?? ''), updatedById: userId ?? null },
      })
    )
  );
}

module.exports = {
  DEFAULTS,
  EMAIL_PLACEHOLDERS,
  getSettings,
  getSetting,
  saveSettings,
};
