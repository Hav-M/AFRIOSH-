// Trainer area: submit trainees' results and correct the ones the admin
// returned. Every route here runs after requireTrainer (approved trainers
// only), and every query is limited to the trainer's own trainings.
const { prisma } = require('../lib/prisma');
const {
  MAX_TRAINEES_PER_SUBMISSION, checkTrainee, checkBatchDetails, diff, logEvent, batchOut, recordForTrainer,
} = require('../services/certSubmissions');

const bad = (res, message) => res.status(400).json({ success: false, message });
const parseId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };

// Whether the training's shared details were edited after this record was
// last returned (by the trainer or the admin).
async function trainingEditedSinceReturn(recordId, batchId) {
  const returned = await prisma.certEvent.findFirst({
    where: { recordId, action: 'returned' }, orderBy: { createdAt: 'desc' }, select: { createdAt: true },
  });
  if (!returned) return false;
  const edited = await prisma.certEvent.count({
    where: { batchId, recordId: null, action: 'training_edited', createdAt: { gt: returned.createdAt } },
  });
  return edited > 0;
}

const NOTHING_CHANGED = 'Nothing has changed since the admin returned this. Make the correction the admin asked for, then send it back.';

const ownBatch = (trainerId, id) =>
  prisma.certBatch.findFirst({ where: { id, trainerId }, include: { partner: { select: { name: true } } } });

// Validates a list of new trainees (no duplicate emails within the list or
// with trainees already in the training). Returns { value } or { error }.
function checkTraineeList(list, existingEmails = []) {
  if (!Array.isArray(list) || !list.length) return { error: 'Add at least one trainee.' };
  if (list.length > MAX_TRAINEES_PER_SUBMISSION) return { error: `Submit ${MAX_TRAINEES_PER_SUBMISSION} trainees at most at a time.` };
  const seen = new Set(existingEmails);
  const out = [];
  for (const [i, raw] of list.entries()) {
    const r = checkTrainee(raw, i + 1);
    if (r.error) return r;
    if (seen.has(r.value.traineeEmail)) return { error: `${r.value.traineeEmail} is already in this training (trainee ${i + 1}).` };
    seen.add(r.value.traineeEmail);
    out.push(r.value);
  }
  return { value: out };
}

// GET /certificates/trainer/options — active list entries to choose from.
const options = async (_req, res, next) => {
  try {
    const [trainings, partners, locations] = await Promise.all([
      prisma.certTraining.findMany({ where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true, title: true, subtitle: true, components: true } }),
      prisma.certPartner.findMany({ where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true } }),
      prisma.certLocation.findMany({ where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    ]);
    return res.json({ success: true, trainings, partners, locations });
  } catch (e) { return next(e); }
};

// GET /certificates/trainer/batches — the trainer's trainings with counts.
const listBatches = async (req, res, next) => {
  try {
    const batches = await prisma.certBatch.findMany({
      where: { trainerId: req.user.sub },
      orderBy: { createdAt: 'desc' },
      include: { partner: { select: { name: true } }, records: { select: { status: true } } },
    });
    const items = batches.map((b) => {
      const counts = { submitted: 0, returned: 0, approved: 0 };
      b.records.forEach((r) => { counts[r.status] += 1; });
      return { ...batchOut(b), trainees: b.records.length, counts };
    });
    return res.json({ success: true, items });
  } catch (e) { return next(e); }
};

// POST /certificates/trainer/batches — one training plus its trainees.
const createBatch = async (req, res, next) => {
  try {
    const details = await checkBatchDetails(req.body);
    if (details.error) return bad(res, details.error);
    const trainees = checkTraineeList(req.body.trainees);
    if (trainees.error) return bad(res, trainees.error);

    const trainerId = req.user.sub;
    const batch = await prisma.$transaction(async (tx) => {
      const b = await tx.certBatch.create({ data: { ...details.data, trainerId } });
      await logEvent(tx, { batchId: b.id, actorId: trainerId, action: 'training_created' });
      for (const t of trainees.value) {
        const r = await tx.certRecord.create({ data: { ...t, batchId: b.id } });
        await logEvent(tx, { recordId: r.id, batchId: b.id, actorId: trainerId, action: 'submitted' });
      }
      return b;
    });
    return res.status(201).json({ success: true, batchId: batch.id, trainees: trainees.value.length });
  } catch (e) { return next(e); }
};

// GET /certificates/trainer/batches/:id
const getBatch = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const batch = id && await ownBatch(req.user.sub, id);
    if (!batch) return res.status(404).json({ success: false, message: 'Training not found' });
    const records = await prisma.certRecord.findMany({ where: { batchId: id }, orderBy: { id: 'asc' } });
    // For returned trainees, say whether the shared details were edited since,
    // so the page can enable "Correct and send back" without other changes.
    const out = await Promise.all(records.map(async (r) => ({
      ...recordForTrainer(r),
      ...(r.status === 'returned' ? { trainingChangedSinceReturn: await trainingEditedSinceReturn(r.id, id) } : {}),
    })));
    return res.json({ success: true, batch: batchOut(batch), records: out });
  } catch (e) { return next(e); }
};

// POST /certificates/trainer/batches/:id/trainees — add more trainees.
const addTrainees = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const batch = id && await ownBatch(req.user.sub, id);
    if (!batch) return res.status(404).json({ success: false, message: 'Training not found' });
    const existing = await prisma.certRecord.findMany({ where: { batchId: id }, select: { traineeEmail: true } });
    const trainees = checkTraineeList(req.body.trainees, existing.map((r) => r.traineeEmail));
    if (trainees.error) return bad(res, trainees.error);
    await prisma.$transaction(async (tx) => {
      for (const t of trainees.value) {
        const r = await tx.certRecord.create({ data: { ...t, batchId: id } });
        await logEvent(tx, { recordId: r.id, batchId: id, actorId: req.user.sub, action: 'submitted' });
      }
    });
    return res.status(201).json({ success: true, added: trainees.value.length });
  } catch (e) { return next(e); }
};

// PATCH /certificates/trainer/batches/:id — change the shared details. Only
// while the admin has returned at least one trainee of this training, so the
// trainer can fix what the admin asked for. Approved trainees are unaffected:
// their certificate details were saved at approval.
const updateBatch = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const batch = id && await ownBatch(req.user.sub, id);
    if (!batch) return res.status(404).json({ success: false, message: 'Training not found' });
    const returned = await prisma.certRecord.count({ where: { batchId: id, status: 'returned' } });
    if (!returned) {
      return res.status(409).json({ success: false, message: 'You can change the training details only when the admin has returned a trainee to you.' });
    }
    const details = await checkBatchDetails(req.body, { partial: true, current: batch, allowInactive: false });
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

// PATCH /certificates/trainer/records/:id — fix a returned trainee and send
// it back to the admin. Allowed only while the record is returned.
const resubmitRecord = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const record = id && await prisma.certRecord.findFirst({ where: { id, batch: { trainerId: req.user.sub } } });
    if (!record) return res.status(404).json({ success: false, message: 'Trainee not found' });
    if (record.status !== 'returned') {
      return res.status(409).json({ success: false, message: 'Only trainees the admin returned to you can be changed.' });
    }
    const t = checkTrainee({ ...record, ...req.body });
    if (t.error) return bad(res, t.error);
    if (t.value.traineeEmail !== record.traineeEmail) {
      const clash = await prisma.certRecord.count({ where: { batchId: record.batchId, traineeEmail: t.value.traineeEmail, NOT: { id } } });
      if (clash) return bad(res, `${t.value.traineeEmail} is already in this training.`);
    }
    const changes = diff(record, t.value);
    // Only send it back after a real correction: to the trainee's details, or
    // to the training's shared details since it was returned.
    if (!Object.keys(changes).length && !(await trainingEditedSinceReturn(id, record.batchId))) {
      return res.status(409).json({ success: false, message: NOTHING_CHANGED });
    }
    await prisma.$transaction(async (tx) => {
      await tx.certRecord.update({ where: { id }, data: { ...t.value, status: 'submitted', returnComment: null, submittedAt: new Date() } });
      await logEvent(tx, { recordId: id, batchId: record.batchId, actorId: req.user.sub, action: 'resubmitted', changes });
    });
    return res.json({ success: true });
  } catch (e) { return next(e); }
};

module.exports = { options, listBatches, createBatch, getBatch, addTrainees, updateBatch, resubmitRecord };
