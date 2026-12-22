// The two emails to trainees (certificate / not passed), edited by the admin
// as plain text with {{placeholders}}. Placeholders may have spaces inside the
// braces ({{ trainee_name }}) and still work. Unknown or broken placeholders
// are refused when saving, so a saved template always renders.
const { EMAIL_PLACEHOLDERS, getSettings, saveSettings } = require('./appSettings');
const { baseLayout, esc } = require('../emails/enrollmentEmails');

const TEMPLATES = {
  certificate: { subjectKey: 'email.certificate.subject', bodyKey: 'email.certificate.body', title: 'Your certificate' },
  notPassed: { subjectKey: 'email.notPassed.subject', bodyKey: 'email.notPassed.body', title: 'Your training result' },
};

const PLACEHOLDER_RE = /\{\{\s*([a-z_]+)\s*\}\}/g;

// Returns an error message, or null when the text is fine for `type`.
function checkTemplateText(text, type, label) {
  const allowed = EMAIL_PLACEHOLDERS[type];
  const unknown = new Set();
  for (const m of text.matchAll(PLACEHOLDER_RE)) if (!allowed.includes(m[1])) unknown.add(m[1]);
  if (unknown.size) {
    return `${label}: unknown placeholder ${[...unknown].map((u) => `{{${u}}}`).join(', ')}. You can use: ${allowed.map((a) => `{{${a}}}`).join(', ')}.`;
  }
  // Anything left with braces after removing valid placeholders is broken,
  // e.g. "{{trainee_name}" or "{trainee_name}}".
  const leftover = text.replace(PLACEHOLDER_RE, '');
  if (/[{}]/.test(leftover)) return `${label}: a placeholder is not written correctly. Use double braces, e.g. {{trainee_name}}.`;
  return null;
}

function validateTemplate(type, { subject, body }) {
  const s = String(subject ?? '').trim();
  const b = String(body ?? '').replace(/\r\n/g, '\n').trim();
  if (!s) return { error: 'The subject is required.' };
  if (s.length > 200) return { error: 'The subject must be 200 characters or fewer.' };
  if (/[\r\n]/.test(s)) return { error: 'The subject must be one line.' };
  if (!b) return { error: 'The message is required.' };
  if (b.length > 10000) return { error: 'The message must be 10,000 characters or fewer.' };
  const err = checkTemplateText(s, type, 'Subject') || checkTemplateText(b, type, 'Message');
  return err ? { error: err } : { value: { subject: s, body: b } };
}

async function getTemplates() {
  const keys = Object.values(TEMPLATES).flatMap((t) => [t.subjectKey, t.bodyKey]);
  const s = await getSettings(keys);
  return Object.fromEntries(Object.entries(TEMPLATES).map(([type, t]) => [type, {
    subject: s[t.subjectKey], body: s[t.bodyKey], placeholders: EMAIL_PLACEHOLDERS[type],
  }]));
}

async function saveTemplate(type, input, userId) {
  const t = TEMPLATES[type];
  if (!t) return { error: 'Unknown email.' };
  const v = validateTemplate(type, input);
  if (v.error) return v;
  await saveSettings({ [t.subjectKey]: v.value.subject, [t.bodyKey]: v.value.body }, userId);
  return { value: v.value };
}

const fill = (text, values, escape) =>
  text.replace(PLACEHOLDER_RE, (_, name) => {
    const v = values[name] ?? '';
    return escape ? esc(v) : String(v);
  });

// HTML body: each paragraph (blank-line separated) becomes <p>, single line
// breaks become <br>, and links are made clickable. Filled values are escaped.
function bodyToHtml(body, values) {
  const html = fill(body, values, true)
    .split(/\n{2,}/)
    .map((para) => `<p style="margin:0 0 14px;">${para.replace(/\n/g, '<br>')}</p>`)
    .join('');
  return html.replace(/(https?:\/\/[^\s<]+)/g, (url) => `<a href="${url}" style="color:#060e67;font-weight:600;">${url}</a>`);
}

// Renders a template (given, or the saved one) with values → { subject, text, html }.
async function renderTemplate(type, values, template) {
  const t = template || (await getTemplates())[type];
  return {
    subject: fill(t.subject, values, false),
    text: fill(t.body, values, false),
    html: baseLayout({ title: TEMPLATES[type].title, bodyHtml: bodyToHtml(t.body, values) }),
  };
}

const SAMPLE_VALUES = {
  trainee_name: 'Sharew Tesfaye Gemeda',
  training_name: 'Defensive Driving Training',
  location: 'Addis Ababa',
  training_date: '12/12/2026',
  certificate_number: 'ET-AT-341/26',
  verification_link: 'https://afriosh.com/verify/K7QM-4XPA-9TRD',
  contact_email: 'info@afriosh.com',
  company_name: 'Afriosh',
};

module.exports = { TEMPLATES, validateTemplate, getTemplates, saveTemplate, renderTemplate, SAMPLE_VALUES };
