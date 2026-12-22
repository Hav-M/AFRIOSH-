// Admin: approve results, open/resend/correct/revoke certificates, and edit
// the two emails to trainees.
const {
  IssueError, approveRecord, sendTraineeEmail, correctCertificate, revokeCertificate, readStoredPdf, loadRecord, attachmentName,
} = require('../services/certificateIssue');
const { getTemplates, saveTemplate, renderTemplate, validateTemplate, SAMPLE_VALUES, TEMPLATES } = require('../services/emailTemplates');
const { getSettings } = require('../services/appSettings');
const { renderCertificatePdf } = require('../services/certificatePdf');

const parseId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
const handle = (fn) => async (req, res, next) => {
  try {
    return await fn(req, res);
  } catch (e) {
    if (e instanceof IssueError) return res.status(e.status).json({ success: false, message: e.message });
    return next(e);
  }
};
const needId = (req) => {
  const id = parseId(req.params.id);
  if (!id) throw new IssueError('Invalid record id');
  return id;
};

// POST /certificates/admin/records/:id/approve { certificateNumber, expiryDate, noExpiry }
const approve = handle(async (req, res) => {
  const { email } = await approveRecord(needId(req), req.body || {}, req.user.sub);
  return res.json({ success: true, email });
});

// POST /certificates/admin/records/:id/resend-email
const resendEmail = handle(async (req, res) => {
  const email = await sendTraineeEmail(needId(req), req.user.sub, { isResend: true });
  return res.json({ success: true, email });
});

// POST /certificates/admin/records/:id/correct { fields…, sendEmail, note }
const correct = handle(async (req, res) => {
  const { email } = await correctCertificate(needId(req), req.body || {}, req.user.sub);
  return res.json({ success: true, email });
});

// POST /certificates/admin/records/:id/revoke { reason }
const revoke = handle(async (req, res) => {
  await revokeCertificate(needId(req), (req.body || {}).reason, req.user.sub);
  return res.json({ success: true });
});

// GET /certificates/admin/records/:id/certificate — the issued PDF.
const certificatePdf = handle(async (req, res) => {
  const record = await loadRecord(needId(req));
  if (!record || record.status !== 'approved' || record.result !== 'passed' || !record.issuedData) {
    throw new IssueError('No certificate was issued for this record.', 404);
  }
  const pdf = readStoredPdf(record.pdfPath) || await renderCertificatePdf(record.issuedData);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${attachmentName(record.certificateNumber)}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.send(pdf);
});

// GET /certificates/admin/email-templates
const listTemplates = handle(async (_req, res) => res.json({ success: true, templates: await getTemplates() }));

// PUT /certificates/admin/email-templates/:type { subject, body }
const updateTemplate = handle(async (req, res) => {
  if (!TEMPLATES[req.params.type]) throw new IssueError('Unknown email.', 404);
  const r = await saveTemplate(req.params.type, req.body || {}, req.user.sub);
  if (r.error) throw new IssueError(r.error);
  return res.json({ success: true, templates: await getTemplates() });
});

// POST /certificates/admin/email-templates/:type/preview { subject, body }
// Shows the (unsaved) text filled with sample values and the current
// contact email and company name.
const previewTemplate = handle(async (req, res) => {
  const type = req.params.type;
  if (!TEMPLATES[type]) throw new IssueError('Unknown email.', 404);
  const v = validateTemplate(type, req.body || {});
  if (v.error) throw new IssueError(v.error);
  const s = await getSettings(['certificate.contactEmail', 'certificate.companyName']);
  const values = { ...SAMPLE_VALUES, contact_email: s['certificate.contactEmail'], company_name: s['certificate.companyName'] };
  const out = await renderTemplate(type, values, v.value);
  return res.json({ success: true, subject: out.subject, text: out.text, html: out.html });
});

module.exports = { approve, resendEmail, correct, revoke, certificatePdf, listTemplates, updateTemplate, previewTemplate };
