// The fixed texts printed on certificates, which the admin can change in
// Certificate settings. Only the changed ones are stored (as JSON in the
// setting "certificate.wording"); everything else uses the original.
const { DEFAULT_WORDING } = require('./certificatePdf');
const { getSetting, saveSettings } = require('./appSettings');
const { checkPrintedText } = require('../utils/certText');

// Order, label shown to the admin, and the most characters allowed (so the
// layout cannot break).
const WORDING_FIELDS = [
  { key: 'tagline', label: 'Under the Afriosh logo', max: 60, note: 'Built-in design only' },
  { key: 'certify', label: 'Before the name', max: 120 },
  { key: 'completed', label: 'Before the training', max: 120 },
  { key: 'deliveredBy', label: '"Delivered by" line', max: 120 },
  { key: 'inPartnership', label: 'Before the partner', max: 60 },
  { key: 'componentsHeading', label: 'Components heading', max: 120 },
  { key: 'companyLabel', label: 'Company label', max: 30 },
  { key: 'locationLabel', label: 'Location label', max: 30 },
  { key: 'trainingDateLabel', label: 'Training date label', max: 30 },
  { key: 'issueDateLabel', label: 'Issue date label', max: 30 },
  { key: 'numberLabel', label: 'Certificate number label', max: 30 },
  { key: 'expiryLabel', label: 'Expiry date label', max: 30 },
  { key: 'noExpiry', label: 'Shown when there is no expiry date', max: 30 },
  { key: 'verifyLine', label: 'Verification line', max: 120, note: 'Use {host} where the website address (afriosh.com) should appear' },
];
const KEYS = WORDING_FIELDS.map((f) => f.key);

function parseOverrides(raw) {
  try {
    const o = JSON.parse(raw || '{}');
    return Object.fromEntries(Object.entries(o).filter(([k, v]) => KEYS.includes(k) && typeof v === 'string'));
  } catch {
    return {};
  }
}

// The wording in use now: { values: {key: text}, overrides: {key: text} }.
async function getWording() {
  const overrides = parseOverrides(await getSetting('certificate.wording'));
  return { values: { ...DEFAULT_WORDING, ...overrides }, overrides };
}

// changes: { key: text } to set, or { key: null } to go back to the original.
// Returns { value } (the new wording) or { error }.
async function saveWording(changes, userId) {
  if (!changes || typeof changes !== 'object') return { error: 'Nothing to save.' };
  const current = parseOverrides(await getSetting('certificate.wording'));
  for (const [key, raw] of Object.entries(changes)) {
    const field = WORDING_FIELDS.find((f) => f.key === key);
    if (!field) return { error: `Unknown text: ${key}` };
    if (raw === null || String(raw).trim() === '' || String(raw).replace(/\s+/g, ' ').trim() === DEFAULT_WORDING[key]) {
      delete current[key]; // back to the original
      continue;
    }
    const r = checkPrintedText(raw, { label: field.label, max: field.max });
    if (r.error) return r;
    if (key !== 'verifyLine' && /[{}]/.test(r.value)) return { error: `${field.label} cannot contain { or }.` };
    if (key === 'verifyLine' && /\{(?!host\})|(?<!\{host)\}/.test(r.value)) return { error: 'In the verification line, only {host} may be used in braces.' };
    current[key] = r.value;
  }
  await saveSettings({ 'certificate.wording': Object.keys(current).length ? JSON.stringify(current) : '' }, userId);
  return { value: await getWording() };
}

module.exports = { WORDING_FIELDS, getWording, saveWording };
