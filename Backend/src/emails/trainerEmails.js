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

module.exports = { buildTrainerApprovedEmail, buildTrainerRejectedEmail };
