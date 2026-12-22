// Admin-managed lists for certificates: trainings (with title and
// components), partners (with logo) and locations. Entries are switched
// inactive instead of deleted, so older records keep their names.
const { prisma } = require('../lib/prisma');
const { checkPrintedText, checkComponents } = require('../utils/certText');
const { saveCertificateImage, sendAsset } = require('../services/certificateAssets');

const bad = (res, message) => res.status(400).json({ success: false, message });
const parseId = (v) => { const n = Number(v); return Number.isInteger(n) && n > 0 ? n : null; };
const toBool = (v) => v === true || v === 'true' || v === '1' || v === 1;
const isDuplicate = (e) => e && e.code === 'P2002';

// ── Trainings ────────────────────────────────────────────────────────────────

function readTraining(body, { partial }) {
  const data = {};
  const fields = [
    ['name', { label: 'Training name', max: 200 }],
    ['title', { label: 'Certificate title', max: 200 }],
    ['subtitle', { label: 'Line under the title', max: 255, required: false }],
  ];
  for (const [key, opts] of fields) {
    if (partial && body[key] === undefined) continue;
    const r = checkPrintedText(body[key], opts);
    if (r.error) return { error: r.error };
    data[key] = r.value;
  }
  if (!partial || body.components !== undefined) {
    const r = checkComponents(body.components);
    if (r.error) return { error: r.error };
    data.components = r.value;
  }
  if (body.isActive !== undefined) data.isActive = toBool(body.isActive);
  return { data };
}

const listTrainings = async (_req, res, next) => {
  try {
    const items = await prisma.certTraining.findMany({ orderBy: [{ isActive: 'desc' }, { name: 'asc' }] });
    return res.json({ success: true, items });
  } catch (e) { return next(e); }
};

const createTraining = async (req, res, next) => {
  try {
    const { data, error } = readTraining(req.body || {}, { partial: false });
    if (error) return bad(res, error);
    const item = await prisma.certTraining.create({ data });
    return res.status(201).json({ success: true, item });
  } catch (e) {
    if (isDuplicate(e)) return res.status(409).json({ success: false, message: 'A training with this name already exists.' });
    return next(e);
  }
};

const updateTraining = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return bad(res, 'Invalid training id');
    const { data, error } = readTraining(req.body || {}, { partial: true });
    if (error) return bad(res, error);
    if (!Object.keys(data).length) return bad(res, 'Nothing to update.');
    const item = await prisma.certTraining.update({ where: { id }, data });
    return res.json({ success: true, item });
  } catch (e) {
    if (isDuplicate(e)) return res.status(409).json({ success: false, message: 'A training with this name already exists.' });
    if (e.code === 'P2025') return res.status(404).json({ success: false, message: 'Training not found' });
    return next(e);
  }
};

// ── Partners ─────────────────────────────────────────────────────────────────

const partnerOut = (p) => ({
  id: p.id, name: p.name, hasLogo: Boolean(p.logoPath), isActive: p.isActive, createdAt: p.createdAt, updatedAt: p.updatedAt,
});

const listPartners = async (_req, res, next) => {
  try {
    const items = await prisma.certPartner.findMany({ orderBy: [{ isActive: 'desc' }, { name: 'asc' }] });
    return res.json({ success: true, items: items.map(partnerOut) });
  } catch (e) { return next(e); }
};

// multipart: name, isActive (optional), logo (file, required when creating)
const createPartner = async (req, res, next) => {
  try {
    const name = checkPrintedText(req.body.name, { label: 'Partner name', max: 200 });
    if (name.error) return bad(res, name.error);
    if (!req.file) return bad(res, 'Upload the partner logo (PNG or JPG).');
    const saved = saveCertificateImage(req.file);
    if (saved.error) return bad(res, saved.error);
    const item = await prisma.certPartner.create({
      data: { name: name.value, logoPath: saved.path, ...(req.body.isActive !== undefined ? { isActive: toBool(req.body.isActive) } : {}) },
    });
    return res.status(201).json({ success: true, item: partnerOut(item) });
  } catch (e) {
    if (isDuplicate(e)) return res.status(409).json({ success: false, message: 'A partner with this name already exists.' });
    return next(e);
  }
};

// multipart: any of name, isActive, logo (replaces the logo)
const updatePartner = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return bad(res, 'Invalid partner id');
    const data = {};
    if (req.body.name !== undefined) {
      const name = checkPrintedText(req.body.name, { label: 'Partner name', max: 200 });
      if (name.error) return bad(res, name.error);
      data.name = name.value;
    }
    if (req.body.isActive !== undefined) data.isActive = toBool(req.body.isActive);
    if (req.file) {
      // The old file is kept: certificates already issued may refer to it.
      const saved = saveCertificateImage(req.file);
      if (saved.error) return bad(res, saved.error);
      data.logoPath = saved.path;
    }
    if (!Object.keys(data).length) return bad(res, 'Nothing to update.');
    const item = await prisma.certPartner.update({ where: { id }, data });
    return res.json({ success: true, item: partnerOut(item) });
  } catch (e) {
    if (isDuplicate(e)) return res.status(409).json({ success: false, message: 'A partner with this name already exists.' });
    if (e.code === 'P2025') return res.status(404).json({ success: false, message: 'Partner not found' });
    return next(e);
  }
};

const partnerLogo = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const partner = id && await prisma.certPartner.findUnique({ where: { id }, select: { logoPath: true } });
    if (!partner) return res.status(404).json({ success: false, message: 'Partner not found' });
    return sendAsset(res, partner.logoPath);
  } catch (e) { return next(e); }
};

// ── Locations ────────────────────────────────────────────────────────────────

const listLocations = async (_req, res, next) => {
  try {
    const items = await prisma.certLocation.findMany({ orderBy: [{ isActive: 'desc' }, { name: 'asc' }] });
    return res.json({ success: true, items });
  } catch (e) { return next(e); }
};

const createLocation = async (req, res, next) => {
  try {
    const name = checkPrintedText((req.body || {}).name, { label: 'Location', max: 200 });
    if (name.error) return bad(res, name.error);
    const item = await prisma.certLocation.create({ data: { name: name.value } });
    return res.status(201).json({ success: true, item });
  } catch (e) {
    if (isDuplicate(e)) return res.status(409).json({ success: false, message: 'This location already exists.' });
    return next(e);
  }
};

const updateLocation = async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return bad(res, 'Invalid location id');
    const body = req.body || {};
    const data = {};
    if (body.name !== undefined) {
      const name = checkPrintedText(body.name, { label: 'Location', max: 200 });
      if (name.error) return bad(res, name.error);
      data.name = name.value;
    }
    if (body.isActive !== undefined) data.isActive = toBool(body.isActive);
    if (!Object.keys(data).length) return bad(res, 'Nothing to update.');
    const item = await prisma.certLocation.update({ where: { id }, data });
    return res.json({ success: true, item });
  } catch (e) {
    if (isDuplicate(e)) return res.status(409).json({ success: false, message: 'This location already exists.' });
    if (e.code === 'P2025') return res.status(404).json({ success: false, message: 'Location not found' });
    return next(e);
  }
};

module.exports = {
  listTrainings, createTraining, updateTraining,
  listPartners, createPartner, updatePartner, partnerLogo,
  listLocations, createLocation, updateLocation,
};
