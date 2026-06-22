const { pool } = require('../config/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{6,15}$/;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const normalizePhone = (v) => clean(v).replace(/[\s()-]/g, '');
const isValidEmail = (v) => EMAIL_RE.test(clean(v));
const isValidPhone = (v) => PHONE_RE.test(normalizePhone(v));

const createConsultingInquiry = async (req, res, next) => {
  try {
    const firstName = clean(req.body.firstName);
    const lastName = clean(req.body.lastName);
    const email = clean(req.body.email);
    const phone = clean(req.body.phone);

    const errors = {};
    if (!firstName) errors.firstName = 'First name is required.';
    if (!lastName) errors.lastName = 'Last name is required.';
    if (!email) errors.email = 'Email is required.';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
    if (!phone) errors.phone = 'Phone number is required.';
    else if (!isValidPhone(phone)) errors.phone = 'Enter a valid phone number (6–15 digits).';

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, message: 'Please correct the highlighted fields', errors });
    }

    const [result] = await pool.query(
      `INSERT INTO consulting_inquiries (
        user_id, service_id, delivery_mode, first_name, last_name, email, phone,
        organization, role_title, project_description, preferred_timeline
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user?.sub ?? null,
        clean(req.body.serviceId) || null,
        clean(req.body.deliveryMode) || null,
        firstName,
        lastName,
        email.toLowerCase(),
        phone,
        clean(req.body.organization) || null,
        clean(req.body.roleTitle) || null,
        clean(req.body.projectDescription) || null,
        clean(req.body.preferredTimeline) || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully',
      inquiry: { id: result.insertId },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createConsultingInquiry,
};
