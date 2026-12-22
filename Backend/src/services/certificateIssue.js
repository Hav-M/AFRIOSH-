// Approving results, issuing certificates and emailing trainees.
//
// - Passed: needs a unique certificate number and an expiry date (or "no
//   expiry"). A random verification code is created, everything printed is
//   saved on the record (issuedData), the PDF is stored privately, and the
//   certificate is emailed once.
// - Not passed: no certificate, number or code; the "not passed" email is sent.
// Approval only succeeds if the record is still waiting for review at that
// moment, so two admins clicking at once cannot issue it twice.
const fs = require('fs');
const path = require('path');

const { prisma } = require('../lib/prisma');
const { sendMail } = require('../utils/email');
const { getSettings } = require('./appSettings');
const { renderTemplate } = require('./emailTemplates');
const { renderCertificatePdf } = require('./certificatePdf');
const { buildCertificateData, printedDate } = require('./certificateData');
const { logEvent, fromDateOnly, certificateStatus } = require('./certSubmissions');
const { generateVerifyCode } = require('../utils/verifyCode');
const { checkPrintedText, checkComponents } = require('../utils/certText');

// DD/MM/YYYY (as saved on the certificate) → YYYY-MM-DD.
const isoFromPrinted = (s) => (s ? `${s.slice(6, 10)}-${s.slice(3, 5)}-${s.slice(0, 2)}` : null);

const uploadsBase = path.resolve(path.join(__dirname, '../../uploads'));
const PDF_DIR = 'certificates';
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

class IssueError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

function checkNumberAndExpiry(input, issueDate) {
  const num = checkPrintedText(input.certificateNumber, { label: 'Certificate number', max: 60 });
  if (num.error) throw new IssueError(num.error === 'Certificate number is required.' ? 'Enter the certificate number.' : num.error);
  const noExpiry = input.noExpiry === true || input.noExpiry === 'true';
  let expiryDate = null;
  if (!noExpiry) {
    const e = String(input.expiryDate || '').trim();
    if (!DATE_RE.test(e) || fromDateOnly(new Date(`${e}T00:00:00Z`)) !== e) {
      throw new IssueError('Enter the expiry date, or tick "No expiry".');
    }
    if (e < fromDateOnly(issueDate)) throw new IssueError('The expiry date cannot be before the issue date.');
    expiryDate = e;
  }
  return { certificateNumber: num.value, noExpiry, expiryDate };
}

async function numberTaken(certificateNumber, exceptId) {
  const clash = await prisma.certRecord.findFirst({ where: { certificateNumber, ...(exceptId ? { NOT: { id: exceptId } } : {}) }, select: { id: true } });
  return Boolean(clash);
}

async function uniqueVerifyCode() {
  for (let i = 0; i < 5; i += 1) {
    const code = generateVerifyCode();
    if (!(await prisma.certRecord.findUnique({ where: { verifyCode: code }, select: { id: true } }))) return code;
  }
  throw new Error('Could not create a unique verification code');
}

// Saves the PDF privately; returns its path relative to uploads/.
function storePdf(recordId, buffer) {
  const dir = path.join(uploadsBase, PDF_DIR);
  fs.mkdirSync(dir, { recursive: true });
  const name = `certificate-${recordId}-${Date.now()}.pdf`;
  fs.writeFileSync(path.join(dir, name), buffer);
  return `${PDF_DIR}/${name}`;
}

function readStoredPdf(relPath) {
  if (!relPath) return null;
  const file = path.resolve(uploadsBase, relPath);
  if (!file.startsWith(path.join(uploadsBase, PDF_DIR) + path.sep) || !fs.existsSync(file)) return null;
  return fs.readFileSync(file);
}

const attachmentName = (num) => `Certificate-${String(num || 'Afriosh').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '')}.pdf`;

// Loads a record with what issuing needs.
const loadRecord = (id) => prisma.certRecord.findUnique({ where: { id }, include: { batch: { include: { partner: true } } } });

// Sends the trainee's email for an approved record and records the outcome.
async function sendTraineeEmail(recordId, actorId, { isResend = false } = {}) {
  const record = await loadRecord(recordId);
  if (!record || record.status !== 'approved') throw new IssueError('Only approved results can be emailed.', 409);
  if (record.revokedAt) throw new IssueError('This certificate is revoked; it is not emailed.', 409);

  const settings = await getSettings(['certificate.contactEmail', 'certificate.companyName']);
  const issued = record.issuedData || {};
  const values = {
    trainee_name: record.result === 'passed' ? issued.traineeName || record.traineeName : record.traineeName,
    training_name: issued.trainingName || record.batch.trainingName,
    location: issued.location || record.batch.location,
    training_date: issued.trainingDate || printedDate(record.batch.trainingDate),
    contact_email: settings['certificate.contactEmail'],
    company_name: settings['certificate.companyName'],
  };

  let mail;
  if (record.result === 'passed') {
    let pdf = readStoredPdf(record.pdfPath);
    if (!pdf) { // stored file missing: rebuild it from the saved details
      pdf = await renderCertificatePdf(issued);
      await prisma.certRecord.update({ where: { id: recordId }, data: { pdfPath: storePdf(recordId, pdf) } });
    }
    const content = await renderTemplate('certificate', { ...values, certificate_number: issued.certificateNumber, verification_link: issued.verifyUrl });
    mail = await sendMail({ to: record.traineeEmail, ...content, attachments: [{ filename: attachmentName(issued.certificateNumber), content: pdf, contentType: 'application/pdf' }] });
  } else {
    mail = await sendMail({ to: record.traineeEmail, ...(await renderTemplate('notPassed', values)) });
  }

  const emailStatus = mail.delivered ? 'sent' : mail.reason === 'not_configured' ? 'not_configured' : 'failed';
  await prisma.$transaction(async (tx) => {
    await tx.certRecord.update({
      where: { id: recordId },
      data: {
        emailStatus,
        emailError: mail.delivered ? null : String(mail.error || mail.reason || 'unknown').slice(0, 500),
        emailSentAt: mail.delivered ? new Date() : undefined,
        emailSendCount: { increment: 1 },
      },
    });
    await logEvent(tx, {
      recordId, batchId: record.batchId, actorId,
      action: mail.delivered ? (isResend ? 'email_resent' : 'email_sent') : 'email_failed',
      note: mail.delivered ? `To ${record.traineeEmail}` : `To ${record.traineeEmail}: ${emailStatus === 'not_configured' ? 'email is not set up on this server' : mail.error || 'failed'}`,
    });
  });
  return emailStatus;
}

// Approves a submitted record. input: { certificateNumber, expiryDate, noExpiry } for passed.
async function approveRecord(recordId, input, actorId) {
  const record = await loadRecord(recordId);
  if (!record) throw new IssueError('Record not found', 404);
  if (record.status !== 'submitted') {
    throw new IssueError(record.status === 'approved' ? 'This result is already approved.' : 'This result is with the trainer for correction.', 409);
  }

  const data = { status: 'approved', approvedAt: new Date(), approvedById: actorId, returnComment: null, emailStatus: 'pending' };
  let pdf = null;
  if (record.result === 'passed') {
    const v = checkNumberAndExpiry(input, record.batch.issueDate);
    if (await numberTaken(v.certificateNumber, recordId)) throw new IssueError(`Certificate number ${v.certificateNumber} is already used by another certificate.`, 409);
    const verifyCode = await uniqueVerifyCode();
    const issued = await buildCertificateData({ batch: record.batch, record, ...v, verifyCode });
    if (!issued.signatureImagePath) throw new IssueError('Upload the General Manager\'s signature in Certificate settings before approving certificates.', 409);
    pdf = await renderCertificatePdf(issued);
    Object.assign(data, {
      certificateNumber: v.certificateNumber,
      expiryDate: v.expiryDate ? new Date(`${v.expiryDate}T00:00:00Z`) : null,
      noExpiry: v.noExpiry,
      verifyCode,
      issuedData: issued,
    });
  }

  try {
    const changed = await prisma.$transaction(async (tx) => {
      // Only if it is still waiting for review (protects against double clicks).
      const r = await tx.certRecord.updateMany({ where: { id: recordId, status: 'submitted' }, data });
      if (r.count !== 1) return false;
      await logEvent(tx, {
        recordId, batchId: record.batchId, actorId, action: 'approved',
        note: record.result === 'passed'
          ? `Certificate ${data.certificateNumber}, ${data.noExpiry ? 'no expiry' : `expires ${printedDate(data.expiryDate)}`}`
          : 'Not passed: no certificate issued',
      });
      return true;
    });
    if (!changed) throw new IssueError('This result was just changed by someone else. Reload and check it.', 409);
  } catch (e) {
    if (e.code === 'P2002') throw new IssueError(`Certificate number ${data.certificateNumber} is already used by another certificate.`, 409);
    throw e;
  }

  if (pdf) await prisma.certRecord.update({ where: { id: recordId }, data: { pdfPath: storePdf(recordId, pdf) } });
  const email = await sendTraineeEmail(recordId, actorId);
  return { email };
}

// Corrects an issued certificate and keeps its number (decision: correct and
// reissue under the same number). Changes the saved certificate details,
// rebuilds the PDF and, if asked, emails the corrected certificate.
const CORRECTABLE = {
  traineeName: { label: 'Full name', max: 100 },
  company: { label: 'Company', max: 200 },
  trainingName: { label: 'Training', max: 200 },
  title: { label: 'Certificate title', max: 200 },
  subtitle: { label: 'Line under the title', max: 255, required: false },
  location: { label: 'Location', max: 200 },
};

async function correctCertificate(recordId, input, actorId) {
  const record = await loadRecord(recordId);
  if (!record || record.status !== 'approved' || record.result !== 'passed') throw new IssueError('Only issued certificates can be corrected.', 409);
  if (record.revokedAt) throw new IssueError('A revoked certificate cannot be corrected.', 409);

  const before = record.issuedData;
  const issued = { ...before };
  const recordData = {};
  const changes = {};
  const set = (key, value) => {
    if (JSON.stringify(issued[key] ?? null) !== JSON.stringify(value ?? null)) { changes[key] = [issued[key] ?? null, value ?? null]; issued[key] = value; }
  };

  for (const [key, opts] of Object.entries(CORRECTABLE)) {
    if (input[key] === undefined) continue;
    const r = checkPrintedText(input[key], opts);
    if (r.error) throw new IssueError(r.error);
    set(key, r.value);
  }
  if (input.components !== undefined) {
    const c = checkComponents(input.components);
    if (c.error) throw new IssueError(c.error);
    set('components', c.value);
  }
  for (const key of ['trainingDate', 'issueDate']) {
    if (input[key] === undefined) continue;
    const s = String(input[key]);
    if (!DATE_RE.test(s)) throw new IssueError('Dates must be valid dates.');
    set(key, printedDate(s));
  }
  if (isoFromPrinted(issued.issueDate) < isoFromPrinted(issued.trainingDate)) throw new IssueError('The issue date cannot be before the training date.');
  if (input.expiryDate !== undefined || input.noExpiry !== undefined) {
    const noExpiry = input.noExpiry === true || input.noExpiry === 'true';
    let expiry = null;
    if (!noExpiry) {
      const e = String(input.expiryDate || '');
      if (!DATE_RE.test(e)) throw new IssueError('Enter the expiry date, or tick "No expiry".');
      expiry = e;
    }
    if (expiry && expiry < isoFromPrinted(issued.issueDate)) throw new IssueError('The expiry date cannot be before the issue date.');
    set('expiryDate', noExpiry ? null : printedDate(expiry));
    recordData.noExpiry = noExpiry;
    recordData.expiryDate = noExpiry ? null : new Date(`${expiry}T00:00:00Z`);
  }
  if (input.traineeEmail !== undefined) {
    const email = String(input.traineeEmail).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new IssueError('Enter a valid email.');
    if (email !== record.traineeEmail) { changes.traineeEmail = [record.traineeEmail, email]; recordData.traineeEmail = email; }
  }
  if (!Object.keys(changes).length) throw new IssueError('Nothing was changed.');

  // Keep the record's own copy of the name and company in step.
  if (changes.traineeName) recordData.traineeName = issued.traineeName;
  if (changes.company) recordData.company = issued.company;

  const pdf = await renderCertificatePdf(issued);
  await prisma.$transaction(async (tx) => {
    await tx.certRecord.update({ where: { id: recordId }, data: { ...recordData, issuedData: issued, pdfPath: storePdf(recordId, pdf) } });
    await logEvent(tx, { recordId, batchId: record.batchId, actorId, action: 'certificate_corrected', note: input.note ? String(input.note).slice(0, 1000) : null, changes });
  });
  const email = input.sendEmail === false ? null : await sendTraineeEmail(recordId, actorId, { isResend: true });
  return { email };
}

async function revokeCertificate(recordId, reason, actorId) {
  const text = String(reason || '').trim();
  if (!text) throw new IssueError('Write the reason for revoking this certificate.');
  if (text.length > 1000) throw new IssueError('The reason must be 1000 characters or fewer.');
  const record = await prisma.certRecord.findUnique({ where: { id: recordId } });
  if (!record || record.status !== 'approved' || record.result !== 'passed') throw new IssueError('Only issued certificates can be revoked.', 409);
  if (record.revokedAt) throw new IssueError('This certificate is already revoked.', 409);
  await prisma.$transaction(async (tx) => {
    await tx.certRecord.update({ where: { id: recordId }, data: { revokedAt: new Date(), revokedById: actorId, revokeReason: text } });
    await logEvent(tx, { recordId, batchId: record.batchId, actorId, action: 'revoked', note: text });
  });
}

module.exports = {
  IssueError, certificateStatus, approveRecord, sendTraineeEmail, correctCertificate, revokeCertificate, readStoredPdf, loadRecord, attachmentName,
};
