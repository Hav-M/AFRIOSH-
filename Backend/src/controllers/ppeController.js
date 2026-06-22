const { pool } = require('../config/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{6,15}$/;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const normalizePhone = (v) => clean(v).replace(/[\s()-]/g, '');
const isValidEmail = (v) => EMAIL_RE.test(clean(v));
const isValidPhone = (v) => PHONE_RE.test(normalizePhone(v));

const createPpeInquiry = async (req, res, next) => {
  try {
    const fullName = clean(req.body.fullName);
    const email = clean(req.body.email);
    const phone = clean(req.body.phone);

    const errors = {};
    if (!fullName) errors.fullName = 'Full Name is required.';
    if (!email) errors.email = 'Email Address is required.';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
    if (!phone) errors.phone = 'Phone Number is required.';
    else if (!isValidPhone(phone)) errors.phone = 'Enter a valid phone number (6–15 digits).';

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, message: 'Please correct the highlighted fields', errors });
    }

    const [result] = await pool.query(
      `INSERT INTO ppe_inquiries (
        user_id, item_name, item_category, full_name, email, phone, company, quantity, message
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user?.sub ?? null,
        clean(req.body.itemName) || null,
        clean(req.body.itemCategory) || null,
        fullName,
        email.toLowerCase(),
        phone,
        clean(req.body.company) || null,
        clean(req.body.quantity) || null,
        clean(req.body.message) || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Enquiry submitted successfully',
      inquiry: { id: result.insertId },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createPpeInquiry,
};
