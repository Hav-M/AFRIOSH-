// Emails to trainers about their account. Contact email and company name come
// from the certificate settings the admin edits in the dashboard.
const { getAppUrl } = require('../config/env');
const { baseLayout, esc } = require('./enrollmentEmails');

function buildTrainerApprovedEmail({ firstName, companyName, contactEmail }) {
  const trainerUrl = `${getAppUrl()}/trainer`;
  const subject = `Your trainer account has been approved — ${companyName}`;
  const bodyHtml = `
    <p>Dear ${esc(firstName)},</p>
    <p>Your trainer account has been <strong>approved</strong>. You can now sign in and submit your trainees' results from the trainer area.</p>
    <p style="margin:24px 0;"><a href="${esc(trainerUrl)}" style="display:inline-block;background:#fa7304;color:#060e67;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:10px;">Open the trainer area</a></p>
    <p>If you have any questions, please contact us at ${esc(contactEmail)}.</p>
    <p>Kind regards,<br>${esc(companyName)}</p>`;
  const text = [
    `Dear ${firstName},`,
    '',
    "Your trainer account has been approved. You can now sign in and submit your trainees' results from the trainer area:",
    trainerUrl,
    '',
    `If you have any questions, please contact us at ${contactEmail}.`,
    '',
    'Kind regards,',
    companyName,
  ].join('\n');

  return { subject, html: baseLayout({ title: 'Trainer account approved', bodyHtml }), text };
}

function buildTrainerRejectedEmail({ firstName, companyName, contactEmail }) {
  const subject = `Your trainer application — ${companyName}`;
  const bodyHtml = `
    <p>Dear ${esc(firstName)},</p>
    <p>Thank you for registering as a trainer. After review, your trainer application was not approved.</p>
    <p>If you have any questions, please contact us at ${esc(contactEmail)}.</p>
    <p>Kind regards,<br>${esc(companyName)}</p>`;
  const text = [
    `Dear ${firstName},`,
    '',
    'Thank you for registering as a trainer. After review, your trainer application was not approved.',
    '',
    `If you have any questions, please contact us at ${contactEmail}.`,
    '',
    'Kind regards,',
    companyName,
  ].join('\n');

  return { subject, html: baseLayout({ title: 'Trainer application', bodyHtml }), text };
}

function buildRecordReturnedEmail({ firstName, traineeName, trainingName, comment, batchId, companyName }) {
  const url = `${getAppUrl()}/trainer/trainings/${batchId}`;
  const subject = `Returned for correction: ${traineeName} — ${trainingName}`;
  const bodyHtml = `
    <p>Dear ${esc(firstName)},</p>
    <p>The admin has returned the result for <strong>${esc(traineeName)}</strong> (${esc(trainingName)}) to you for correction, with this comment:</p>
    <blockquote style="margin:16px 0;padding:12px 16px;border-left:4px solid #fa7304;background:#f8f9fc;white-space:pre-wrap;">${esc(comment)}</blockquote>
    <p>Please correct it and send it back from the trainer area.</p>
    <p style="margin:24px 0;"><a href="${esc(url)}" style="display:inline-block;background:#fa7304;color:#060e67;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:10px;">Open the training</a></p>
    <p>Kind regards,<br>${esc(companyName)}</p>`;
  const text = [
    `Dear ${firstName},`,
    '',
    `The admin has returned the result for ${traineeName} (${trainingName}) to you for correction, with this comment:`,
    '',
    comment,
    '',
    `Please correct it and send it back from the trainer area: ${url}`,
    '',
    'Kind regards,',
    companyName,
  ].join('\n');
  return { subject, html: baseLayout({ title: 'Returned for correction', bodyHtml }), text };
}

// An admin created the trainer account: a link to choose a password.
function buildTrainerInvitationEmail({ firstName, setPasswordUrl, validDays, companyName, contactEmail }) {
  const subject = `You have been added as a trainer — ${companyName}`;
  const bodyHtml = `
    <p>Dear ${esc(firstName)},</p>
    <p>${esc(companyName)} has created a trainer account for you. With it you can submit your trainees' results after each training.</p>
    <p>To start, choose your password:</p>
    <p style="margin:24px 0;"><a href="${esc(setPasswordUrl)}" style="display:inline-block;background:#fa7304;color:#060e67;font-weight:700;text-decoration:none;padding:12px 24px;border-radius:10px;">Choose my password</a></p>
    <p>This link works once and expires in ${validDays} days. Afterwards, sign in with “Trainer” on the sign-in page.</p>
    <p>If you were not expecting this, please contact us at ${esc(contactEmail)}.</p>
    <p>Kind regards,<br>${esc(companyName)}</p>`;
  const text = [
    `Dear ${firstName},`,
    '',
    `${companyName} has created a trainer account for you. With it you can submit your trainees' results after each training.`,
    '',
    `To start, choose your password (the link works once and expires in ${validDays} days):`,
    setPasswordUrl,
    '',
    'Afterwards, sign in with "Trainer" on the sign-in page.',
    '',
    `If you were not expecting this, please contact us at ${contactEmail}.`,
    '',
    'Kind regards,',
    companyName,
  ].join('\n');
  return { subject, html: baseLayout({ title: 'Your trainer account', bodyHtml }), text };
}

module.exports = { buildTrainerApprovedEmail, buildTrainerRejectedEmail, buildRecordReturnedEmail, buildTrainerInvitationEmail };
