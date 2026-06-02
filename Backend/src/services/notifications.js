/**
 * Notification hooks for enrollment status changes.
 * Wire SMS_EMAIL_PROVIDER env vars when integrating Twilio, Africa's Talking, etc.
 */

const logNotification = (channel, payload) => {
  if (process.env.NODE_ENV !== 'test') {
    console.log(`[notification:${channel}]`, JSON.stringify(payload));
  }
};

async function sendEnrollmentStatusEmail({ to, firstName, referenceCode, status, courseTitle, sessionDate }) {
  const subjectMap = {
    payment_verified: 'Payment verified — Afriosh Training',
    approved: 'Enrollment confirmed — your seat is reserved',
    rejected: 'Training enrollment update',
    cancelled: 'Training enrollment cancelled',
  };

  logNotification('email', {
    to,
    subject: subjectMap[status] || 'Training enrollment update',
    body: {
      firstName,
      referenceCode,
      status,
      courseTitle,
      sessionDate,
    },
  });

  return { sent: Boolean(process.env.SMTP_HOST), channel: 'email' };
}

async function sendEnrollmentStatusSms({ phone, firstName, referenceCode, status, courseTitle }) {
  const messageMap = {
    payment_verified: `Hi ${firstName}, your payment for ${courseTitle} (${referenceCode}) was verified. We will confirm your seat shortly.`,
    approved: `Hi ${firstName}, your seat for ${courseTitle} is confirmed. Ref: ${referenceCode}. See you in class!`,
    rejected: `Hi ${firstName}, we could not approve enrollment ${referenceCode}. Please contact Afriosh support.`,
    cancelled: `Hi ${firstName}, enrollment ${referenceCode} was cancelled. Contact us if you have questions.`,
  };

  logNotification('sms', {
    phone,
    message: messageMap[status] || `Enrollment ${referenceCode} status: ${status}`,
  });

  return { sent: Boolean(process.env.SMS_API_KEY), channel: 'sms' };
}

async function notifyEnrollmentStatusChange(enrollment, status) {
  const payload = {
    to: enrollment.email,
    phone: enrollment.phone,
    firstName: enrollment.firstName,
    referenceCode: enrollment.referenceCode,
    status,
    courseTitle: enrollment.courseTitle,
    sessionDate: enrollment.sessionStartsAt,
  };

  await Promise.all([
    sendEnrollmentStatusEmail(payload),
    sendEnrollmentStatusSms(payload),
  ]);
}

module.exports = {
  notifyEnrollmentStatusChange,
};
