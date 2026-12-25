// Trainer accounts: the admin approves or rejects them; a trainer can check
// their own status.
const crypto = require('crypto');

const { prisma } = require('../lib/prisma');
const { sendMail } = require('../utils/email');
const { hashPassword } = require('../utils/password');
const { getAppUrl } = require('../config/env');
const { getSettings } = require('../services/appSettings');
const { issuePasswordToken } = require('./accountController');
const { buildTrainerApprovedEmail, buildTrainerRejectedEmail, buildTrainerInvitationEmail } = require('../emails/trainerEmails');

const STATUSES = ['pending', 'approved', 'rejected'];

const trainerSelect = {
  id: true,
  firstName: true,
  middleName: true,
  lastName: true,
  email: true,
  phone: true,
  isActive: true,
  trainerStatus: true,
  trainerReviewedAt: true,
  createdAt: true,
  lastLoginAt: true,
  trainerReviewedBy: { select: { firstName: true, lastName: true } },
};

// GET /certificates/admin/trainers?status=pending&q=&page=&pageSize=
const listTrainers = async (req, res, next) => {
  try {
    const status = STATUSES.includes(req.query.status) ? req.query.status : undefined;
    const q = String(req.query.q || '').trim();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));

    const where = {
      role: 'trainer',
      ...(status ? { trainerStatus: status } : {}),
      ...(q
        ? {
            OR: [
              { firstName: { contains: q } },
              { middleName: { contains: q } },
              { lastName: { contains: q } },
              { email: { contains: q } },
            ],
          }
        : {}),
    };

    const [items, total, grouped] = await Promise.all([
      prisma.user.findMany({
        where,
        select: trainerSelect,
        // Waiting applications first, then newest.
        orderBy: [{ trainerStatus: 'asc' }, { createdAt: 'desc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.user.count({ where }),
      prisma.user.groupBy({ by: ['trainerStatus'], where: { role: 'trainer' }, _count: { _all: true } }),
    ]);

    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    grouped.forEach((g) => { if (g.trainerStatus) counts[g.trainerStatus] = g._count._all; });

    return res.json({ success: true, items, total, page, pageSize, counts });
  } catch (error) {
    return next(error);
  }
};

// POST /certificates/admin/trainers/:id/approve  and  /:id/reject
const decideTrainer = (decision) => async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid trainer id' });
    }

    const trainer = await prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, firstName: true, email: true, trainerStatus: true },
    });
    if (!trainer || trainer.role !== 'trainer') {
      return res.status(404).json({ success: false, message: 'Trainer not found' });
    }
    if (trainer.trainerStatus === decision) {
      return res.status(409).json({
        success: false,
        message: decision === 'approved' ? 'This trainer is already approved.' : 'This trainer is already rejected.',
      });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: {
        trainerStatus: decision,
        trainerReviewedAt: new Date(),
        trainerReviewedById: req.user.sub,
      },
      select: trainerSelect,
    });

    // The decision is saved even if the email fails; the admin is told.
    const settings = await getSettings(['certificate.contactEmail', 'certificate.companyName']);
    const details = {
      firstName: trainer.firstName,
      contactEmail: settings['certificate.contactEmail'],
      companyName: settings['certificate.companyName'],
    };
    const template = decision === 'approved' ? buildTrainerApprovedEmail(details) : buildTrainerRejectedEmail(details);
    const mail = await sendMail({ to: trainer.email, ...template });

    return res.json({
      success: true,
      trainer: updated,
      email: mail.delivered ? 'sent' : mail.reason === 'not_configured' ? 'not_configured' : 'failed',
    });
  } catch (error) {
    return next(error);
  }
};

// ── Admin adds a trainer ─────────────────────────────────────────────────────
// The account is approved straight away and the trainer is emailed a link to
// choose their own password. The admin never sees or sends a password.
const INVITE_DAYS = 3;

async function sendInvitation(trainer) {
  const rawToken = await issuePasswordToken(trainer.id, INVITE_DAYS * 24 * 60);
  const setPasswordUrl = `${getAppUrl()}/reset-password?token=${rawToken}&invite=1`;
  const s = await getSettings(['certificate.contactEmail', 'certificate.companyName']);
  const mail = await sendMail({
    to: trainer.email,
    ...buildTrainerInvitationEmail({
      firstName: trainer.firstName, setPasswordUrl, validDays: INVITE_DAYS,
      companyName: s['certificate.companyName'], contactEmail: s['certificate.contactEmail'],
    }),
  });
  return mail.delivered ? 'sent' : mail.reason === 'not_configured' ? 'not_configured' : 'failed';
}

// POST /certificates/admin/trainers { firstName, middleName, lastName, email }
const createTrainer = async (req, res, next) => {
  try {
    const b = req.body || {};
    const name = (v) => String(v || '').replace(/\s+/g, ' ').trim();
    const firstName = name(b.firstName);
    const middleName = name(b.middleName);
    const lastName = name(b.lastName);
    const email = String(b.email || '').trim().toLowerCase();
    if (!firstName || !middleName || !lastName) return res.status(400).json({ success: false, message: 'First, middle and last name are required.' });
    if ([firstName, middleName, lastName].some((n) => n.length > 100)) return res.status(400).json({ success: false, message: 'Names must be 100 characters or fewer.' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
    if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
      return res.status(409).json({ success: false, message: 'This email already has an account.' });
    }

    // A random password nobody knows: the trainer sets their own from the email.
    const trainer = await prisma.user.create({
      data: {
        firstName, middleName, lastName, email,
        passwordHash: await hashPassword(crypto.randomBytes(32).toString('hex')),
        role: 'trainer', trainerStatus: 'approved', trainerReviewedAt: new Date(), trainerReviewedById: req.user.sub,
      },
      select: { ...trainerSelect },
    });
    const email_ = await sendInvitation(trainer);
    return res.status(201).json({ success: true, trainer, email: email_ });
  } catch (error) {
    return next(error);
  }
};

// POST /certificates/admin/trainers/:id/invite — a new set-password link (the
// previous one stops working).
const resendInvitation = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const trainer = Number.isInteger(id) && id > 0 && await prisma.user.findUnique({ where: { id }, select: { id: true, role: true, firstName: true, email: true, isActive: true } });
    if (!trainer || trainer.role !== 'trainer') return res.status(404).json({ success: false, message: 'Trainer not found' });
    if (!trainer.isActive) return res.status(409).json({ success: false, message: 'This account is deactivated.' });
    return res.json({ success: true, email: await sendInvitation(trainer) });
  } catch (error) {
    return next(error);
  }
};

// GET /certificates/trainer/status (any signed-in trainer, approved or not)
const myTrainerStatus = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { role: true, trainerStatus: true },
    });
    if (!user || user.role !== 'trainer') {
      return res.status(403).json({ success: false, message: 'Trainer access required' });
    }
    const contactEmail = (await getSettings(['certificate.contactEmail']))['certificate.contactEmail'];
    return res.json({ success: true, trainerStatus: user.trainerStatus, contactEmail });
  } catch (error) {
    return next(error);
  }
};

// GET /certificates/trainer/summary (approved trainers only): counts of the
// trainer's own trainee records by status.
const myTrainerSummary = async (req, res, next) => {
  try {
    const grouped = await prisma.certRecord.groupBy({
      by: ['status'],
      where: { batch: { trainerId: req.user.sub } },
      _count: { _all: true },
    });
    const counts = { submitted: 0, returned: 0, approved: 0 };
    grouped.forEach((g) => { counts[g.status] = g._count._all; });
    const trainings = await prisma.certBatch.count({ where: { trainerId: req.user.sub } });
    return res.json({ success: true, trainings, records: counts });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createTrainer,
  resendInvitation,
  myTrainerSummary,
  listTrainers,
  approveTrainer: decideTrainer('approved'),
  rejectTrainer: decideTrainer('rejected'),
  myTrainerStatus,
};
