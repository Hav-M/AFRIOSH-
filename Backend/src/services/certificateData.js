// Gathers everything printed on a certificate, in one place, so previews and
// issued certificates are built exactly the same way.
const { getCertificatePublicUrl } = require('../config/env');
const { getSettings } = require('./appSettings');
const { formatVerifyCode } = require('../utils/verifyCode');
const { fromDateOnly } = require('./certSubmissions');

// YYYY-MM-DD (or a Date) → DD/MM/YYYY, as on the hardcopy.
const printedDate = (value) => {
  const s = value instanceof Date ? fromDateOnly(value) : value;
  return s ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : null;
};

const verifyUrlFor = (code) => `${getCertificatePublicUrl()}/verify/${formatVerifyCode(code)}`;

/**
 * @param {object} p
 *   batch       CertBatch with `partner` ({ name, logoPath }) included
 *   record      CertRecord (traineeName, company)
 *   certificateNumber, expiryDate (YYYY-MM-DD) or noExpiry, verifyCode (stored form)
 * @returns {Promise<object>} details for renderCertificatePdf, also saved as
 *   the record's issuedData when a certificate is issued.
 */
async function buildCertificateData({ batch, record, certificateNumber, expiryDate, noExpiry, verifyCode }) {
  const settings = await getSettings([
    'certificate.signatureImage', 'certificate.signatureName', 'certificate.signatureTitle',
  ]);
  const publicUrl = getCertificatePublicUrl();
  return {
    // Saved with the certificate, so it is always drawn the way it was issued.
    layout: 'landscape-v1',
    title: batch.title,
    subtitle: batch.subtitle || null,
    traineeName: record.traineeName,
    trainingName: batch.trainingName,
    partnerName: batch.partner ? batch.partner.name : null,
    partnerLogoPath: batch.partner ? batch.partner.logoPath : null,
    components: Array.isArray(batch.components) ? batch.components : [],
    company: record.company,
    location: batch.location,
    trainingDate: printedDate(batch.trainingDate),
    issueDate: printedDate(batch.issueDate),
    certificateNumber: certificateNumber || null,
    expiryDate: noExpiry ? null : printedDate(expiryDate),
    verifyCode: formatVerifyCode(verifyCode),
    verifyUrl: verifyUrlFor(verifyCode),
    verifyHost: publicUrl.replace(/^https?:\/\//i, ''),
    signatureImagePath: settings['certificate.signatureImage'] || null,
    signatureName: settings['certificate.signatureName'],
    signatureTitle: settings['certificate.signatureTitle'],
  };
}

module.exports = { buildCertificateData, printedDate, verifyUrlFor };
