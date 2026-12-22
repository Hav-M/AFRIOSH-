// Admin review of trainee records: the queue, one record with its history,
// direct edits, and returning a record to the trainer with a comment.
// (Approval, certificates and emails to trainees come in a later stage.)
const { prisma } = require('../lib/prisma');
const { sendMail } = require('../utils/email');
const { getSettings } = require('../services/appSettings');
const { buildRecordReturnedEmail } = require('../emails/trainerEmails');
const {
  checkTrainee, checkBatchDetails, diff, logEvent, batchOut, recordForAdmin, todayInAddis,
} = require('../services/certSubmissions');

const bad = (res, message) => res.status(400).json({ success: false, message });
const parseId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
const STATUSES = ['submitted', 'returned', 'approved'];
const trainerName = (u) => (u ? [u.firstName, u.middleName, u.lastName].filter(Boolean).join(' ') : null);

const recordInclude = {
  batch: {
    include: {
      partner: { select: { name: true } },
      trainer: { select: { id: true, firstName: true, middleName: true, lastName: true, email: true } },
    },
  },
};

const listItem = (r) => ({
  ...recordForAdmin(r),
  trainingName: r.batch.trainingName,
  location: r.batch.location,
  trainingDate: batchOut(r.batch).trainingDate,
  trainerName: trainerName(r.batch.trainer),
});

// GET /certificates/admin/records?status=&q=&page=&pageSize=
const listRecords = async (req, res, next) => {
  try {
    const status = STATUSES.includes(req.query.status) ? req.query.status : undefined;
    const q = String(req.query.q || '').trim();
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
    // Issued certificates: approved and passed, optionally by certificate status.
    const issued = req.query.issued === '1';
    const today = new Date(`${todayInAddis()}T00:00:00.000Z`);
    const certFilter = {
      valid: { revokedAt: null, OR: [{ noExpiry: true }, { expiryDate: { gte: today } }] },
      expired: { revokedAt: null, noExpiry: false, expiryDate: { lt: today } },
      revoked: { revokedAt: { not: null } },
    }[req.query.certStatus];
    const where = {
      ...(issued ? { status: 'approved', result: 'passed', ...(certFilter ? { AND: [certFilter] } : {}) } : {}),
      ...(status && !issued ? { status } : {}),
      ...(q ? {
        OR: [
          { traineeName: { contains: q } },
          { traineeEmail: { contains: q } },
          { company: { contains: q } },
          { certificateNumber: { contains: q } },
          { batch: { trainingName: { contains: q } } },
        ],
      } : {}),
    };
    const [records, total, grouped] = await Promise.all([
      prisma.certRecord.findMany({
        where, include: recordInclude,
        // Oldest waiting first, so nothing sits at the bottom of the queue.
        orderBy: issued ? [{ approvedAt: 'desc' }] : status === 'submitted' ? [{ submittedAt: 'asc' }] : [{ updatedAt: 'desc' }],
        skip: (page - 1) * pageSize, take: pageSize,
      }),
      prisma.certRecord.count({ where }),
      prisma.certRecord.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    grouped.forEach((g) => { counts[g.status] = g._count._all; });
    let certCounts;
    if (issued) {
      const base = { status: 'approved', result: 'passed' };
      const [valid, expired, revoked] = await Promise.all([
        prisma.certRecord.count({ where: { ...base, revokedAt: null, OR: [{ noExpiry: true }, { expiryDate: { gte: today } }] } }),
        prisma.certRecord.count({ where: { ...base, revokedAt: null, noExpiry: false, expiryDate: { lt: today } } }),
        prisma.certRecord.count({ where: { ...base, revokedAt: { not: null } } }),
      ]);
      certCounts = { valid, expired, revoked };
    }
    return res.json({ success: true, items: records.map(listItem), total, page, pageSize, counts, certCounts });
  } catch (e) { return next(e); }
};

// GET /certificates/admin/records/:id — the record, its training, other
// trainees of that training, and the full history.
const getRecord = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const record = id && await prisma.certRecord.findUnique({ where: { id }, include: recordInclude });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    const [events, siblings] = await Promise.all([
      prisma.certEvent.findMany({
        where: { OR: [{ recordId: id }, { batchId: record.batchId, recordId: null }] },
        orderBy: { createdAt: 'asc' },
        include: { actor: { select: { firstName: true, lastName: true, role: true } } },
      }),
      prisma.certRecord.count({ where: { batchId: record.batchId, NOT: { id } } }),
    ]);
    return res.json({
      success: true,
      record: recordForAdmin(record),
      batch: { ...batchOut(record.batch), trainer: { ...record.batch.trainer, name: trainerName(record.batch.trainer) }, otherTrainees: siblings },
      history: events.map((ev) => ({
        id: ev.id, action: ev.action, note: ev.note, changes: ev.changes, createdAt: ev.createdAt,
        actor: ev.actor ? { name: `${ev.actor.firstName} ${ev.actor.lastName}`, role: ev.actor.role } : null,
        scope: ev.recordId ? 'trainee' : 'training',
      })),
    });
  } catch (e) { return next(e); }
};

// PATCH /certificates/admin/records/:id — edit the trainee's details.
const updateRecord = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const record = id && await prisma.certRecord.findUnique({ where: { id } });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    if (record.status === 'approved') {
      return res.status(409).json({ success: false, message: 'This record is approved and locked. Use "Correct certificate" instead.' });
    }
    const t = checkTrainee({ ...record, ...req.body });
    if (t.error) return bad(res, t.error);
    if (t.value.traineeEmail !== record.traineeEmail) {
      const clash = await prisma.certRecord.count({ where: { batchId: record.batchId, traineeEmail: t.value.traineeEmail, NOT: { id } } });
      if (clash) return bad(res, `${t.value.traineeEmail} is already in this training.`);
    }
    const changes = diff(record, t.value);
    if (!Object.keys(changes).length) return bad(res, 'Nothing was changed.');
    await prisma.$transaction(async (tx) => {
      await tx.certRecord.update({ where: { id }, data: t.value });
      await logEvent(tx, { recordId: id, batchId: record.batchId, actorId: req.user.sub, action: 'admin_edited', changes });
    });
    return res.json({ success: true });
  } catch (e) { return next(e); }
};

// PATCH /certificates/admin/batches/:id — edit the shared training details.
// Affects every trainee of the training that is not approved yet.
const updateBatch = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const batch = id && await prisma.certBatch.findUnique({ where: { id } });
    if (!batch) return res.status(404).json({ success: false, message: 'Training not found' });
    const details = await checkBatchDetails(req.body, { partial: true, allowInactive: true, allowTitleEdit: true, current: batch });
    if (details.error) return bad(res, details.error);
    const changes = diff(batch, details.data);
    if (!Object.keys(changes).length) return bad(res, 'Nothing was changed.');
    await prisma.$transaction(async (tx) => {
      await tx.certBatch.update({ where: { id }, data: details.data });
      await logEvent(tx, { batchId: id, actorId: req.user.sub, action: 'training_edited', changes });
    });
    return res.json({ success: true });
  } catch (e) { return next(e); }
};

// POST /certificates/admin/records/:id/return { comment }
const returnRecord = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const comment = String((req.body || {}).comment || '').trim();
    if (!comment) return bad(res, 'Write a comment telling the trainer what to correct.');
    if (comment.length > 2000) return bad(res, 'The comment must be 2000 characters or fewer.');
    const record = id && await prisma.certRecord.findUnique({ where: { id }, include: recordInclude });
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    if (record.status !== 'submitted') {
      return res.status(409).json({ success: false, message: record.status === 'returned' ? 'This record is already returned to the trainer.' : 'This record is approved and locked.' });
    }
    await prisma.$transaction(async (tx) => {
      await tx.certRecord.update({ where: { id }, data: { status: 'returned', returnComment: comment } });
      await logEvent(tx, { recordId: id, batchId: record.batchId, actorId: req.user.sub, action: 'returned', note: comment });
    });

    const { 'certificate.companyName': companyName } = await getSettings(['certificate.companyName']);
    const trainer = record.batch.trainer;
    const mail = await sendMail({
      to: trainer.email,
      ...buildRecordReturnedEmail({
        firstName: trainer.firstName, traineeName: record.traineeName, trainingName: record.batch.trainingName,
        comment, batchId: record.batchId, companyName,
      }),
    });
    return res.json({ success: true, email: mail.delivered ? 'sent' : mail.reason === 'not_configured' ? 'not_configured' : 'failed' });
  } catch (e) { return next(e); }
};

module.exports = { listRecords, getRecord, updateRecord, updateBatch, returnRecord };
