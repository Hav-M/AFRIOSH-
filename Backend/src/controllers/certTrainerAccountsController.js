// Trainer accounts: the admin approves or rejects them; a trainer can check
// their own status.
const { prisma } = require('../lib/prisma');
const { sendMail } = require('../utils/email');
const { getSettings } = require('../services/appSettings');
const { buildTrainerApprovedEmail, buildTrainerRejectedEmail } = require('../emails/trainerEmails');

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
  myTrainerSummary,
  listTrainers,
  approveTrainer: decideTrainer('approved'),
  rejectTrainer: decideTrainer('rejected'),
  myTrainerStatus,
};
