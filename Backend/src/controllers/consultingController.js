const { prisma } = require('../config/db');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{6,15}$/;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const normalizePhone = (v) => clean(v).replace(/[\s()-]/g, '');
const isValidEmail = (v) => EMAIL_RE.test(clean(v));
const isValidPhone = (v) => PHONE_RE.test(normalizePhone(v));

const createConsultingInquiry = async (req, res, next) => {
  try {
    const firstName = clean(req.body.firstName);
    const middleName = clean(req.body.middleName);
    const lastName = clean(req.body.lastName);
    const email = clean(req.body.email);
    const phone = clean(req.body.phone);
    const organization = clean(req.body.organization);
    const location = clean(req.body.location);
    const preferredTimeline = clean(req.body.preferredTimeline);

    const errors = {};
    if (!firstName) errors.firstName = 'First name is required.';
    if (!middleName) errors.middleName = 'Middle name is required.';
    if (!lastName) errors.lastName = 'Last name is required.';
    if (!email) errors.email = 'Email is required.';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
    if (!phone) errors.phone = 'Phone number is required.';
    else if (!isValidPhone(phone)) errors.phone = 'Enter a valid phone number (6–15 digits).';
    if (!organization) errors.organization = 'Organisation is required.';
    if (!location) errors.location = 'Location is required.';
    if (!preferredTimeline) errors.preferredTimeline = 'Timeline is required.';

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, message: 'Please correct the highlighted fields', errors });
    }

    const created = await prisma.consultingInquiry.create({
      data: {
        serviceId: clean(req.body.serviceId) || null,
        deliveryMode: clean(req.body.deliveryMode) || null,
        firstName,
        middleName,
        lastName,
        email: email.toLowerCase(),
        phone,
        organization,
        roleTitle: clean(req.body.roleTitle) || null,
        location,
        projectDescription: clean(req.body.projectDescription) || null,
        preferredTimeline,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully',
      inquiry: { id: created.id },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createConsultingInquiry,
};
