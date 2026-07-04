/**
 * Enrollment notifications — email (and optional SMS stub).
 * Configure SMTP_* in .env for real delivery; otherwise messages log to console.
 */

const { sendMail } = require('../utils/email');
const {
  buildEnrollmentApprovedEmail,
  buildEnrollmentRejectedEmail,
  buildEnrollmentReceivedEmail,
} = require('../emails/enrollmentEmails');

const logNotification = (channel, payload) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`[notification:${channel}]`, JSON.stringify(payload));
  }
};

async function sendEnrollmentStatusEmail(enrollment, status) {
  let template;
  if (status === 'approved' || status === 'payment_verified') {
    template = buildEnrollmentApprovedEmail(enrollment);
  } else if (status === 'rejected' || status === 'cancelled') {
    template = buildEnrollmentRejectedEmail(enrollment);
  } else {
    return { sent: false, channel: 'email', reason: 'no_template' };
  }

  const result = await sendMail({
    to: enrollment.email,
    subject: template.subject,
    text: template.text,
    html: template.html,
  });

  if (result.delivered) {
    console.log(`[email:enrollment] Confirmation sent to ${enrollment.email} (${enrollment.referenceCode})`);
  } else {
    console.warn(`[email:enrollment] NOT delivered to ${enrollment.email} — ${result.reason || result.error || 'unknown'}`);
  }

  return { sent: result.delivered, channel: 'email' };
}

async function sendEnrollmentReceivedEmail(enrollment) {
  const template = buildEnrollmentReceivedEmail(enrollment);
  const result = await sendMail({
    to: enrollment.email,
    subject: template.subject,
    text: template.text,
    html: template.html,
  });

  if (result.delivered) {
    console.log(`[email:enrollment] Received notice sent to ${enrollment.email} (${enrollment.referenceCode})`);
  } else {
    console.warn(`[email:enrollment] Received notice NOT delivered to ${enrollment.email}`);
  }
  return { sent: result.delivered, channel: 'email' };
}

async function sendEnrollmentStatusSms({ phone, firstName, referenceCode, status, courseTitle }) {
  const messageMap = {
    approved: `Hi ${firstName}, your place for ${courseTitle} is confirmed. Ref: ${referenceCode}.`,
    payment_verified: `Hi ${firstName}, your payment for ${courseTitle} (${referenceCode}) was verified.`,
    rejected: `Hi ${firstName}, we could not approve enrollment ${referenceCode}. Contact Afriosh support.`,
    cancelled: `Hi ${firstName}, enrollment ${referenceCode} was cancelled. Contact us if you have questions.`,
  };

  logNotification('sms', {
    phone,
    message: messageMap[status] || `Enrollment ${referenceCode} status: ${status}`,
  });

  return { sent: Boolean(process.env.SMS_API_KEY), channel: 'sms' };
}

async function notifyEnrollmentStatusChange(enrollment, status) {
  const normalized = status === 'payment_verified' ? 'approved' : status;
  const payload = {
    to: enrollment.email,
    phone: enrollment.phone,
    firstName: enrollment.firstName,
    referenceCode: enrollment.referenceCode,
    status: normalized,
    courseTitle: enrollment.courseTitle,
    sessionDate: enrollment.sessionStartsAt,
  };

  await Promise.all([
    sendEnrollmentStatusEmail(enrollment, normalized),
    sendEnrollmentStatusSms(payload),
  ]);
}

module.exports = {
  notifyEnrollmentStatusChange,
  sendEnrollmentReceivedEmail,
};
