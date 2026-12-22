const { getAppUrl } = require('../config/env');

const DELIVERY_LABELS = {
  classroom: 'Classroom (in-person)',
  elearning: 'E-learning',
  webinar: 'Webinar (live online)',
};

// Makes any typed text safe to put inside an HTML email: characters such as
// < > " are shown as plain text, so they can't become links or formatting.
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function fmtMoney(amount, currency = 'ETB') {
  if (amount == null) return '—';
  return `${currency} ${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function baseLayout({ title, bodyHtml }) {
  const brand = esc(process.env.MAIL_FROM_NAME || 'Afriosh');
  title = esc(title);
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f2f4fb;font-family:Segoe UI,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f2f4fb;padding:32px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(6,14,103,0.08);">
        <tr><td style="background:#060e67;padding:28px 32px;">
          <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#fa7304;">${brand}</p>
          <h1 style="margin:8px 0 0;font-size:22px;font-weight:700;color:#ffffff;">${title}</h1>
        </td></tr>
        <tr><td style="padding:32px;color:#060e67;font-size:15px;line-height:1.6;">${bodyHtml}</td></tr>
        <tr><td style="padding:20px 32px;background:#f8f9fc;border-top:1px solid #e4eaf5;font-size:12px;color:#060e6799;">
          Questions? Reply to this email or contact info@afriosh.com
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

function invoiceBlock(enrollment) {
  const rows = [
    ['Reference', enrollment.referenceCode],
    ['Course', enrollment.courseTitle],
    ['Amount', fmtMoney(enrollment.priceAmount, enrollment.priceCurrency)],
    ['Payment method', enrollment.paymentMethodName || enrollment.paymentMethod || '—'],
    ['Transaction ref', enrollment.txRef || '—'],
    ['Delivery mode', DELIVERY_LABELS[enrollment.deliveryMode] || enrollment.deliveryMode],
  ];
  const tableRows = rows.map(([label, value]) => `
    <tr>
      <td style="padding:10px 12px;border-bottom:1px solid #e4eaf5;font-size:12px;font-weight:700;color:#060e6799;text-transform:uppercase;letter-spacing:0.05em;">${label}</td>
      <td style="padding:10px 12px;border-bottom:1px solid #e4eaf5;font-size:14px;font-weight:600;color:#060e67;text-align:right;">${esc(value)}</td>
    </tr>`).join('');

  return `
    <h2 style="margin:24px 0 12px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#060e67;">Payment invoice</h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e4eaf5;border-radius:12px;overflow:hidden;">${tableRows}</table>`;
}

function deliveryDetailsBlock(enrollment) {
  const dashboardUrl = `${getAppUrl()}/my-learning`;

  if (enrollment.deliveryMode === 'classroom') {
    return `
      <h2 style="margin:24px 0 12px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#060e67;">Classroom details</h2>
      <ul style="margin:0;padding-left:20px;color:#060e67;">
        <li><strong>Date & time:</strong> ${fmtDate(enrollment.sessionStartsAt)}${enrollment.sessionEndsAt ? ` — ${fmtDate(enrollment.sessionEndsAt)}` : ''}</li>
        <li><strong>Location:</strong> ${esc(enrollment.sessionLocation || 'To be confirmed — we will contact you if needed.')}</li>
      </ul>
      <p style="margin:16px 0 0;">Please arrive 15 minutes early with a valid ID. Bring any materials listed in your course welcome pack.</p>`;
  }

  if (enrollment.deliveryMode === 'elearning') {
    return `
      <h2 style="margin:24px 0 12px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#060e67;">E-learning access</h2>
      <p>Your course is available on the Afriosh learning portal. Sign in and open <strong>My trainings</strong> to start learning.</p>
      <p style="margin:16px 0;"><a href="${dashboardUrl}" style="display:inline-block;background:#fa7304;color:#060e67;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:10px;">Open my learning dashboard</a></p>`;
  }

  if (enrollment.deliveryMode === 'webinar') {
    const zoomHint = /^https?:\/\//i.test(enrollment.sessionLocation || '')
      ? `<p><strong>Zoom link:</strong> <a href="${esc(enrollment.sessionLocation)}">${esc(enrollment.sessionLocation)}</a></p>`
      : `<p><strong>Zoom link:</strong> ${esc(enrollment.sessionLocation || 'You will receive the Zoom meeting link before the session starts.')}</p>`;
    return `
      <h2 style="margin:24px 0 12px;font-size:14px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#060e67;">Webinar details</h2>
      <ul style="margin:0;padding-left:20px;color:#060e67;">
        <li><strong>Session date:</strong> ${fmtDate(enrollment.sessionStartsAt)}</li>
      </ul>
      ${zoomHint}
      <p style="margin:16px 0 0;">Course materials and assignments are on your learning dashboard after the live session.</p>
      <p style="margin:12px 0;"><a href="${dashboardUrl}" style="display:inline-block;background:#fa7304;color:#060e67;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:10px;">Open my learning dashboard</a></p>`;
  }

  return '';
}

function buildEnrollmentApprovedEmail(enrollment) {
  const firstName = enrollment.firstName || 'there';
  const subject = `Enrollment confirmed — ${enrollment.courseTitle} (${enrollment.referenceCode})`;
  const bodyHtml = `
    <p>Hi ${esc(firstName)},</p>
    <p>Great news — your payment has been verified and your enrollment is <strong>confirmed</strong>.</p>
    ${invoiceBlock(enrollment)}
    ${deliveryDetailsBlock(enrollment)}
    <p style="margin-top:24px;">Thank you for choosing Afriosh. We look forward to supporting your learning journey.</p>`;

  const text = [
    `Hi ${firstName},`,
    '',
    'Your payment has been verified and your enrollment is confirmed.',
    '',
    `Reference: ${enrollment.referenceCode}`,
    `Course: ${enrollment.courseTitle}`,
    `Amount: ${fmtMoney(enrollment.priceAmount, enrollment.priceCurrency)}`,
    `Delivery: ${DELIVERY_LABELS[enrollment.deliveryMode] || enrollment.deliveryMode}`,
    enrollment.deliveryMode === 'classroom' ? `Location: ${enrollment.sessionLocation || 'TBC'}` : '',
    enrollment.deliveryMode === 'classroom' ? `Date: ${fmtDate(enrollment.sessionStartsAt)}` : '',
  ].filter(Boolean).join('\n');

  return {
    subject,
    html: baseLayout({ title: 'Enrollment confirmed', bodyHtml }),
    text,
  };
}

function buildEnrollmentRejectedEmail(enrollment) {
  const firstName = enrollment.firstName || 'there';
  const subject = `Enrollment update — ${enrollment.referenceCode}`;
  const bodyHtml = `
    <p>Hi ${esc(firstName)},</p>
    <p>We were unable to approve your enrollment for <strong>${esc(enrollment.courseTitle)}</strong> (ref: ${esc(enrollment.referenceCode)}).</p>
    <p>If you believe this is an error or would like to discuss payment options, please contact us at info@afriosh.com.</p>`;
  const text = `Hi ${firstName},\n\nWe could not approve enrollment ${enrollment.referenceCode} for ${enrollment.courseTitle}. Contact info@afriosh.com for assistance.`;

  return {
    subject,
    html: baseLayout({ title: 'Enrollment update', bodyHtml }),
    text,
  };
}

function buildEnrollmentReceivedEmail(enrollment) {
  const firstName = enrollment.firstName || 'there';
  const subject = `Enrollment received — ${enrollment.referenceCode}`;
  const bodyHtml = `
    <p>Hi ${esc(firstName)},</p>
    <p>We received your enrollment request for <strong>${esc(enrollment.courseTitle)}</strong>.</p>
    <p>Reference: <strong>${esc(enrollment.referenceCode)}</strong></p>
    <p>Our team will verify your payment shortly. You will receive a confirmation email with your invoice once payment is approved.</p>`;
  const text = `Hi ${firstName},\n\nWe received your enrollment for ${enrollment.courseTitle}. Ref: ${enrollment.referenceCode}. We will email you once payment is verified.`;

  return {
    subject,
    html: baseLayout({ title: 'Enrollment received', bodyHtml }),
    text,
  };
}

module.exports = {
  buildEnrollmentApprovedEmail,
  buildEnrollmentRejectedEmail,
  buildEnrollmentReceivedEmail,
  fmtMoney,
  // Shared with other emails so they all look the same.
  baseLayout,
  esc,
};
