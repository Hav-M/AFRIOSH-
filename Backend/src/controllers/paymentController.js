const path = require('path');

const { prisma } = require('../config/db');

const logoUrl = (logoPath) => (logoPath ? `/uploads/payment-logos/${path.basename(logoPath)}` : null);

/** HTML checkboxes in multipart forms send "on"; JSON sends true/"true". */
const parseBool = (value, defaultValue = false) => {
  if (value === undefined || value === null) return defaultValue;
  if (value === true || value === 'true' || value === '1' || value === 'on') return true;
  if (value === false || value === 'false' || value === '0' || value === 'off') return false;
  return defaultValue;
};

const mapMethod = (m) => ({
  id: m.id,
  type: m.type,
  name: m.name,
  logoUrl: logoUrl(m.logoPath),
  bankName: m.bankName,
  accountHolder: m.accountHolder,
  accountNumber: m.accountNumber,
  walletNumber: m.walletNumber,
  requiresProof: m.requiresProof,
  isInstant: m.isInstant,
  isActive: m.isActive,
  sortOrder: m.sortOrder,
});

const listPublicMethods = async (_req, res, next) => {
  try {
    const methods = await prisma.paymentMethod.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return res.json({
      success: true,
      methods: methods.map(mapMethod),
    });
  } catch (error) {
    return next(error);
  }
};

const listAdminMethods = async (_req, res, next) => {
  try {
    const methods = await prisma.paymentMethod.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    });

    return res.json({
      success: true,
      methods: methods.map(mapMethod),
    });
  } catch (error) {
    return next(error);
  }
};

const createMethod = async (req, res, next) => {
  try {
    const {
      type,
      name,
      bankName,
      accountHolder,
      accountNumber,
      walletNumber,
      requiresProof,
      isInstant,
      isActive,
      sortOrder,
    } = req.body;

    if (!type || !name) {
      return res.status(400).json({ success: false, message: 'type and name are required' });
    }
    if (type === 'chapa') {
      return res.status(400).json({ success: false, message: 'Online payment is not available yet.' });
    }
    if (!['bank', 'mobile'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid payment type' });
    }

    const logoPath = req.file ? path.join('payment-logos', req.file.filename) : null;

    const method = await prisma.paymentMethod.create({
      data: {
        type,
        name: name.trim(),
        logoPath,
        bankName: bankName?.trim() || null,
        accountHolder: accountHolder?.trim() || null,
        accountNumber: accountNumber?.trim() || null,
        walletNumber: walletNumber?.trim() || null,
        requiresProof: parseBool(requiresProof, type !== 'chapa'),
        isInstant: parseBool(isInstant, type === 'chapa'),
        isActive: parseBool(isActive, true),
        sortOrder: sortOrder != null ? Number(sortOrder) : 0,
      },
    });

    return res.status(201).json({ success: true, method: mapMethod(method) });
  } catch (error) {
    return next(error);
  }
};

const updateMethod = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const allowed = [
      'type', 'name', 'bankName', 'accountHolder', 'accountNumber',
      'walletNumber', 'requiresProof', 'isInstant', 'isActive', 'sortOrder',
    ];
    const data = {};

    for (const f of allowed) {
      if (req.body[f] !== undefined) {
        if (['requiresProof', 'isInstant', 'isActive'].includes(f)) {
          data[f] = parseBool(req.body[f]);
        } else if (f === 'sortOrder') {
          data[f] = Number(req.body[f]);
        } else if (typeof req.body[f] === 'string') {
          data[f] = req.body[f].trim() || null;
        } else {
          data[f] = req.body[f];
        }
      }
    }

    if (data.type === 'chapa') {
      return res.status(400).json({ success: false, message: 'Online payment is not available yet.' });
    }
    if (data.type !== undefined && !['bank', 'mobile'].includes(data.type)) {
      return res.status(400).json({ success: false, message: 'Invalid payment type' });
    }

    if (req.file) {
      data.logoPath = path.join('payment-logos', req.file.filename);
    }

    const method = await prisma.paymentMethod.update({
      where: { id },
      data,
    });

    return res.json({ success: true, method: mapMethod(method) });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Payment method not found' });
    }
    return next(error);
  }
};

const deleteMethod = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    // Bookings that used this method keep their details; the database clears
    // their link to it (ON DELETE SET NULL), so they show only the payment type.
    await prisma.paymentMethod.delete({ where: { id } });
    return res.json({ success: true, message: 'Payment method deleted' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Payment method not found' });
    }
    return next(error);
  }
};

module.exports = {
  listPublicMethods,
  listAdminMethods,
  createMethod,
  updateMethod,
  deleteMethod,
  logoUrl,
};
