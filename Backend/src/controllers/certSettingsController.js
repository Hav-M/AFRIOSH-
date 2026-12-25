// Certificate settings (admin only): the General Manager's signature and its
// caption, the contact email and company name used in emails, plus a sample
// certificate and a preview of a trainee's certificate. Trainers have no
// route here, so they can neither see nor change the signature.
const { prisma } = require('../lib/prisma');
const { getSettings, saveSettings } = require('../services/appSettings');
const { saveCertificateImage, sendAsset, checkDesignImage } = require('../services/certificateAssets');
const { renderCertificatePdf, renderLayoutGuide, DEFAULT_WORDING } = require('../services/certificatePdf');
const { WORDING_FIELDS, getWording, saveWording } = require('../services/certificateWording');
const { buildCertificateData } = require('../services/certificateData');
const { checkPrintedText, cleanText } = require('../utils/certText');

const bad = (res, message) => res.status(400).json({ success: false, message });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const KEYS = ['certificate.signatureImage', 'certificate.signatureName', 'certificate.signatureTitle', 'certificate.contactEmail', 'certificate.companyName', 'certificate.designImage'];

const settingsOut = (s) => ({
  hasSignature: Boolean(s['certificate.signatureImage']),
  hasDesign: Boolean(s['certificate.designImage']),
  signatureName: s['certificate.signatureName'],
  signatureTitle: s['certificate.signatureTitle'],
  contactEmail: s['certificate.contactEmail'],
  companyName: s['certificate.companyName'],
});

// GET /certificates/admin/settings
const getCertificateSettings = async (_req, res, next) => {
  try {
    return res.json({ success: true, settings: settingsOut(await getSettings(KEYS)) });
  } catch (e) { return next(e); }
};

// PATCH /certificates/admin/settings { signatureName, signatureTitle, contactEmail, companyName }
const updateCertificateSettings = async (req, res, next) => {
  try {
    const b = req.body || {};
    const values = {};
    const printed = [
      ['signatureName', 'certificate.signatureName', 'Name under the signature'],
      ['signatureTitle', 'certificate.signatureTitle', 'Title under the signature'],
      ['companyName', 'certificate.companyName', 'Company name'],
    ];
    for (const [field, key, label] of printed) {
      if (b[field] === undefined) continue;
      const r = checkPrintedText(b[field], { label, max: 100 });
      if (r.error) return bad(res, r.error);
      values[key] = r.value;
    }
    if (b.contactEmail !== undefined) {
      const email = cleanText(b.contactEmail).toLowerCase();
      if (!EMAIL_RE.test(email) || email.length > 255) return bad(res, 'Enter a valid contact email.');
      values['certificate.contactEmail'] = email;
    }
    if (!Object.keys(values).length) return bad(res, 'Nothing to update.');
    await saveSettings(values, req.user.sub);
    return res.json({ success: true, settings: settingsOut(await getSettings(KEYS)) });
  } catch (e) { return next(e); }
};

// POST /certificates/admin/settings/signature (multipart: signature)
const uploadSignature = async (req, res, next) => {
  try {
    if (!req.file) return bad(res, 'Choose the signature image (PNG or JPG).');
    const saved = saveCertificateImage(req.file);
    if (saved.error) return bad(res, saved.error);
    // The old file is kept: certificates already issued may refer to it.
    await saveSettings({ 'certificate.signatureImage': saved.path }, req.user.sub);
    return res.json({ success: true, settings: settingsOut(await getSettings(KEYS)) });
  } catch (e) { return next(e); }
};

// ── Certificate design (one for all certificates) ──

// POST /certificates/admin/settings/design (multipart: design)
const uploadDesign = async (req, res, next) => {
  try {
    const problem = checkDesignImage(req.file);
    if (problem) return bad(res, problem);
    const saved = saveCertificateImage(req.file);
    if (saved.error) return bad(res, saved.error);
    // The old file is kept: certificates already issued keep their design.
    await saveSettings({ 'certificate.designImage': saved.path }, req.user.sub);
    return res.json({ success: true, settings: settingsOut(await getSettings(KEYS)) });
  } catch (e) { return next(e); }
};

// DELETE /certificates/admin/settings/design — back to the built-in design.
const removeDesign = async (req, res, next) => {
  try {
    await saveSettings({ 'certificate.designImage': '' }, req.user.sub);
    return res.json({ success: true, settings: settingsOut(await getSettings(KEYS)) });
  } catch (e) { return next(e); }
};

// GET /certificates/admin/settings/design
const designImage = async (_req, res, next) => {
  try {
    const { 'certificate.designImage': rel } = await getSettings(['certificate.designImage']);
    return sendAsset(res, rel);
  } catch (e) { return next(e); }
};

// GET /certificates/admin/certificate-layout-guide
const layoutGuide = async (_req, res, next) => {
  try {
    return sendPdf(res, await renderLayoutGuide(), 'certificate-layout-guide.pdf');
  } catch (e) { return next(e); }
};

// ── Certificate wording ──

// GET /certificates/admin/settings/wording
const getCertificateWording = async (_req, res, next) => {
  try {
    const w = await getWording();
    return res.json({ success: true, fields: WORDING_FIELDS, defaults: DEFAULT_WORDING, values: w.values, overrides: w.overrides });
  } catch (e) { return next(e); }
};

// PATCH /certificates/admin/settings/wording { key: text | null }
const updateCertificateWording = async (req, res, next) => {
  try {
    const r = await saveWording(req.body || {}, req.user.sub);
    if (r.error) return bad(res, r.error);
    return res.json({ success: true, fields: WORDING_FIELDS, defaults: DEFAULT_WORDING, values: r.value.values, overrides: r.value.overrides });
  } catch (e) { return next(e); }
};

// GET /certificates/admin/settings/signature
const signatureImage = async (_req, res, next) => {
  try {
    const { 'certificate.signatureImage': rel } = await getSettings(['certificate.signatureImage']);
    return sendAsset(res, rel);
  } catch (e) { return next(e); }
};

const sendPdf = (res, buffer, filename) => {
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
  res.setHeader('Cache-Control', 'private, no-store');
  return res.send(buffer);
};

const SAMPLE_COMPONENTS = [
  'Defensive driving theory and hazard perception',
  'Risk awareness and driver behaviour management',
  'Practical on-road defensive driving assessment',
  'Driver competency evaluation',
];

// GET /certificates/admin/certificate-sample?variant=standard|long
// A sample with made-up details, to check the design and the signature.
const certificateSample = async (req, res, next) => {
  try {
    const long = req.query.variant === 'long';
    const partner = await prisma.certPartner.findFirst({ where: { isActive: true }, orderBy: { name: 'asc' } });
    const batch = {
      title: 'Temporary Certificate of Competence',
      subtitle: '(Valid Pending Issuance of Original Certificate)',
      trainingName: long
        ? 'Advanced Occupational Safety, Health and Environmental Risk Management for Heavy Construction and Mining Supervisors'
        : 'Defensive Driving Training',
      partner: partner ? { name: partner.name, logoPath: partner.logoPath } : null,
      components: long
        ? Array.from({ length: 12 }, (_, i) => `${['Hazard identification, risk assessment and control hierarchy applied to excavation, scaffolding and confined space operations', 'Permit-to-work systems', 'Fire prevention and emergency response'][i % 3]} (${i + 1})`)
        : SAMPLE_COMPONENTS,
      location: long ? 'Addis Ababa, Bole Sub-City, Training Centre Hall 3' : 'Addis Ababa',
      trainingDate: '2026-12-12',
      issueDate: '2026-12-14',
    };
    const record = long
      ? { traineeName: 'Wolde-Giorgis Haile-Mariam Tesfaye-Gebremedhin Alemayehu-Kebede Abebe', company: 'Ethiopian Construction Works Corporation – Heavy Equipment and Mining Division' }
      : { traineeName: 'Sample Trainee Name', company: 'Sample Company' };
    const data = await buildCertificateData({
      batch, record, certificateNumber: 'SAMPLE-000/00', expiryDate: '2027-03-31', noExpiry: false, verifyCode: 'SAMP1E000000',
    });
    return sendPdf(res, await renderCertificatePdf(data, { watermark: 'SAMPLE' }), `certificate-sample${long ? '-long' : ''}.pdf`);
  } catch (e) { return next(e); }
};

// GET /certificates/admin/records/:id/preview?certificateNumber=&expiryDate=&noExpiry=
// The trainee's certificate as it would be issued, marked PREVIEW.
const recordPreview = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const record = Number.isInteger(id) && id > 0 && await prisma.certRecord.findUnique({
      where: { id }, include: { batch: { include: { partner: true } } },
    });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    if (record.result !== 'passed') return bad(res, 'Only passed trainees receive a certificate.');

    let certificateNumber = record.certificateNumber;
    if (req.query.certificateNumber !== undefined && String(req.query.certificateNumber).trim()) {
      const r = checkPrintedText(req.query.certificateNumber, { label: 'Certificate number', max: 60 });
      if (r.error) return bad(res, r.error);
      certificateNumber = r.value;
    }
    const noExpiry = req.query.noExpiry === 'true' || (req.query.noExpiry === undefined && record.noExpiry);
    let expiryDate = record.expiryDate;
    if (req.query.expiryDate) {
      if (!DATE_RE.test(String(req.query.expiryDate))) return bad(res, 'Expiry date must be a valid date.');
      expiryDate = String(req.query.expiryDate);
    }
    // Issued certificates show their real code; previews a placeholder.
    const data = await buildCertificateData({
      batch: record.batch, record, certificateNumber, expiryDate, noExpiry,
      verifyCode: record.verifyCode || 'PREV1EW00000',
    });
    return sendPdf(res, await renderCertificatePdf(data, { watermark: 'PREVIEW' }), `certificate-preview-${id}.pdf`);
  } catch (e) { return next(e); }
};

module.exports = {
  getCertificateSettings, updateCertificateSettings, uploadSignature, signatureImage, certificateSample, recordPreview,
  uploadDesign, removeDesign, designImage, layoutGuide, getCertificateWording, updateCertificateWording,
};
