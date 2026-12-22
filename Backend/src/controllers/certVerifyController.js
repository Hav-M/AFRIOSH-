// Public certificate verification (no login). Shows only what the
// verification page needs: status, trainee's name, training, issue date,
// expiry date and certificate number. Never the email or anything else.
const { prisma } = require('../lib/prisma');
const { normalizeVerifyCode, formatVerifyCode } = require('../utils/verifyCode');
const { certificateStatus } = require('../services/certSubmissions');

const notFound = (res) => res.status(404).json({ success: false, found: false, message: 'Certificate not found' });

// GET /certificates/verify/:code
const verifyCertificate = async (req, res, next) => {
  try {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow'); // keep names out of search engines

    const code = normalizeVerifyCode(req.params.code);
    if (!code) return notFound(res);

    const record = await prisma.certRecord.findUnique({
      where: { verifyCode: code },
      select: {
        status: true, result: true, revokedAt: true, noExpiry: true, expiryDate: true, certificateNumber: true, issuedData: true,
      },
    });
    if (!record || record.status !== 'approved' || record.result !== 'passed' || !record.issuedData) return notFound(res);

    // The saved certificate details (including any correction).
    const issued = record.issuedData;
    return res.json({
      success: true,
      found: true,
      certificate: {
        status: certificateStatus(record), // valid | expired | revoked
        traineeName: issued.traineeName,
        trainingName: issued.trainingName,
        issueDate: issued.issueDate, // DD/MM/YYYY
        expiryDate: record.noExpiry ? null : issued.expiryDate, // DD/MM/YYYY or null (no expiry)
        certificateNumber: record.certificateNumber,
        code: formatVerifyCode(code),
      },
    });
  } catch (e) { return next(e); }
};

module.exports = { verifyCertificate };
