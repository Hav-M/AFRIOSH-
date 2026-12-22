// Shared rules for trainings delivered (CertBatch) and trainee records
// (CertRecord): validation, history and the shapes sent to each role.
const { prisma } = require('../lib/prisma');
const { checkPrintedText, checkComponents, cleanText } = require('../utils/certText');

const MAX_TRAINEES_PER_SUBMISSION = 100;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

// Today's date in Addis Ababa, as YYYY-MM-DD.
const todayInAddis = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Addis_Ababa' }).format(new Date());

const toDateOnly = (s) => new Date(`${s}T00:00:00.000Z`);
const fromDateOnly = (d) => (d ? new Date(d).toISOString().slice(0, 10) : null);

function checkDate(raw, label) {
  const v = String(raw || '').trim();
  if (!DATE_RE.test(v) || Number.isNaN(toDateOnly(v).getTime()) || fromDateOnly(toDateOnly(v)) !== v) {
    return { error: `${label} must be a valid date.` };
  }
  return { value: v };
}

// One trainee's details. Returns { value } or { error }.
function checkTrainee(raw, position) {
  const where = position ? ` (trainee ${position})` : '';
  const t = raw || {};
  const name = checkPrintedText(t.traineeName, { label: `Full name${where}`, max: 100 });
  if (name.error) return name;
  const email = cleanText(t.traineeEmail).toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 255) return { error: `Enter a valid email${where}.` };
  const company = checkPrintedText(t.company, { label: `Company${where}`, max: 200 });
  if (company.error) return company;
  if (!['passed', 'not_passed'].includes(t.result)) return { error: `Choose Passed or Not passed${where}.` };
  return { value: { traineeName: name.value, traineeEmail: email, company: company.value, result: t.result } };
}

// The shared training details. `partial` allows updating only some fields.
// Looks up the chosen training, partner and location in the admin lists
// (active entries only, unless `allowInactive` for an existing record).
// `allowTitleEdit` is set by admin routes only (never from the request body).
async function checkBatchDetails(body, { partial = false, allowInactive = false, allowTitleEdit = false, current = null } = {}) {
  const data = {};
  const b = body || {};
  const active = allowInactive ? {} : { isActive: true };

  if (!partial || b.trainingId !== undefined) {
    const training = await prisma.certTraining.findFirst({ where: { id: Number(b.trainingId) || 0, ...active } });
    if (!training) return { error: 'Choose a training from the list.' };
    data.trainingId = training.id;
    data.trainingName = training.name;
    data.title = training.title;
    data.subtitle = training.subtitle;
    if (b.components === undefined) data.components = training.components;
  }
  if (!partial || b.components !== undefined) {
    if (b.components !== undefined) {
      const c = checkComponents(b.components);
      if (c.error) return c;
      data.components = c.value;
    }
  }
  if (!partial || b.partnerId !== undefined) {
    if (b.partnerId === null || b.partnerId === '' || b.partnerId === undefined) {
      data.partnerId = null;
    } else {
      const partner = await prisma.certPartner.findFirst({ where: { id: Number(b.partnerId) || 0, ...active } });
      if (!partner) return { error: 'Choose a partner from the list, or "No partner".' };
      data.partnerId = partner.id;
    }
  }
  if (!partial || b.location !== undefined) {
    const loc = await prisma.certLocation.findFirst({ where: { name: cleanText(b.location), ...active } });
    if (!loc) return { error: 'Choose a location from the list.' };
    data.location = loc.name;
  }
  // Admins may also adjust the title lines for one training delivered.
  for (const [key, opts] of [['title', { label: 'Certificate title', max: 200 }], ['subtitle', { label: 'Line under the title', max: 255, required: false }]]) {
    if (b[key] !== undefined && allowTitleEdit) {
      const r = checkPrintedText(b[key], opts);
      if (r.error) return r;
      data[key] = r.value;
    }
  }

  const today = todayInAddis();
  let trainingDate = current ? fromDateOnly(current.trainingDate) : null;
  let issueDate = current ? fromDateOnly(current.issueDate) : null;
  if (!partial || b.trainingDate !== undefined) {
    const d = checkDate(b.trainingDate, 'Training date');
    if (d.error) return d;
    trainingDate = d.value;
    data.trainingDate = toDateOnly(d.value);
  }
  if (!partial || b.issueDate !== undefined) {
    const d = checkDate(b.issueDate, 'Issue date');
    if (d.error) return d;
    issueDate = d.value;
    data.issueDate = toDateOnly(d.value);
  }
  if (trainingDate && trainingDate > today) return { error: 'The training date cannot be in the future.' };
  if (trainingDate && issueDate && issueDate < trainingDate) return { error: 'The issue date cannot be before the training date.' };

  return { data };
}

// Lists the fields that changed: { field: [before, after] }.
function diff(before, after) {
  const out = {};
  for (const [k, v] of Object.entries(after)) {
    const a = before[k] instanceof Date ? fromDateOnly(before[k]) : before[k];
    const b = v instanceof Date ? fromDateOnly(v) : v;
    if (JSON.stringify(a ?? null) !== JSON.stringify(b ?? null)) out[k] = [a ?? null, b ?? null];
  }
  return out;
}

const logEvent = (db, { recordId = null, batchId = null, actorId = null, action, note = null, changes = null }) =>
  db.certEvent.create({ data: { recordId, batchId, actorId, action, note, changes: changes && Object.keys(changes).length ? changes : undefined } });

// ── Shapes sent to the browser ──

const batchOut = (b) => ({
  id: b.id,
  trainingId: b.trainingId,
  trainingName: b.trainingName,
  title: b.title,
  subtitle: b.subtitle,
  components: b.components,
  partnerId: b.partnerId,
  partnerName: b.partner ? b.partner.name : null,
  location: b.location,
  trainingDate: fromDateOnly(b.trainingDate),
  issueDate: fromDateOnly(b.issueDate),
  createdAt: b.createdAt,
  updatedAt: b.updatedAt,
});

// Trainers never see certificate numbers, expiry dates or codes.
const recordForTrainer = (r) => ({
  id: r.id,
  batchId: r.batchId,
  traineeName: r.traineeName,
  traineeEmail: r.traineeEmail,
  company: r.company,
  result: r.result,
  status: r.status,
  returnComment: r.status === 'returned' ? r.returnComment : null,
  submittedAt: r.submittedAt,
  approvedAt: r.approvedAt,
  updatedAt: r.updatedAt,
});

// valid | expired | revoked | null (not an issued certificate). A certificate
// is valid up to and including its expiry date (Addis Ababa time).
function certificateStatus(r) {
  if (!r || r.status !== 'approved' || r.result !== 'passed') return null;
  if (r.revokedAt) return 'revoked';
  if (r.noExpiry || !r.expiryDate) return 'valid';
  return fromDateOnly(r.expiryDate) < todayInAddis() ? 'expired' : 'valid';
}

const formatCode = (c) => (c ? String(c).replace(/(.{4})(?=.)/g, '$1-') : null);

const recordForAdmin = (r) => ({
  ...recordForTrainer(r),
  returnComment: r.returnComment,
  certificateNumber: r.certificateNumber,
  expiryDate: fromDateOnly(r.expiryDate),
  noExpiry: r.noExpiry,
  verifyCode: formatCode(r.verifyCode),
  certificateStatus: certificateStatus(r),
  issuedData: r.issuedData || null,
  hasPdf: Boolean(r.pdfPath),
  revokedAt: r.revokedAt,
  revokeReason: r.revokeReason,
  emailStatus: r.emailStatus,
  emailError: r.emailError,
  emailSentAt: r.emailSentAt,
  emailSendCount: r.emailSendCount,
});

module.exports = {
  MAX_TRAINEES_PER_SUBMISSION,
  todayInAddis,
  fromDateOnly,
  checkTrainee,
  checkBatchDetails,
  diff,
  logEvent,
  batchOut,
  recordForTrainer,
  recordForAdmin,
  certificateStatus,
};
