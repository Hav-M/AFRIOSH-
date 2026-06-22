const path = require('path');

const { pool } = require('../config/db');
const { signFileToken } = require('../utils/fileTokens');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9]{6,15}$/;

const clean = (v) => (typeof v === 'string' ? v.trim() : '');
const normalizePhone = (v) => clean(v).replace(/[\s()-]/g, '');
const relPath = (file) => (file ? path.join('networking', file.filename) : null);

const isValidEmail = (v) => EMAIL_RE.test(clean(v));
const isValidPhone = (v) => PHONE_RE.test(normalizePhone(v));

const createJobSeeker = async (req, res, next) => {
  try {
    const cvFile = req.files?.cv?.[0] || null;
    const credFile = req.files?.credentials?.[0] || null;

    const givenName = clean(req.body.givenName);
    const citizenship = clean(req.body.citizenship);
    const authorizedCountries = clean(req.body.authorizedCountries);
    const email = clean(req.body.email);
    const telephone = clean(req.body.telephone);
    const hseExperience = clean(req.body.hseExperience);

    const errors = {};
    if (!givenName) errors.givenName = 'Given Name is required.';
    if (!citizenship) errors.citizenship = 'Citizenship is required.';
    if (!authorizedCountries) errors.authorizedCountries = 'Authorized countries for work is required.';
    if (!email) errors.email = 'Email is required.';
    else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
    if (!telephone) errors.telephone = 'Telephone is required.';
    else if (!isValidPhone(telephone)) errors.telephone = 'Enter a valid phone number (6–15 digits).';
    if (!hseExperience) errors.hseExperience = 'Years of work experience in HSE is required.';
    if (!cvFile) errors.cv = 'Please upload your CV.';
    if (!credFile) errors.credentials = 'Please upload your credentials.';

    // Optional feedback contact — validated only when provided.
    const feedbackEmail = clean(req.body.feedbackEmail);
    const feedbackPhone = clean(req.body.feedbackPhone);
    if (feedbackEmail && !isValidEmail(feedbackEmail)) {
      errors.feedbackEmail = 'Enter a valid email address.';
    }
    if (feedbackPhone && !isValidPhone(feedbackPhone)) {
      errors.feedbackPhone = 'Enter a valid phone number (6–15 digits).';
    }

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, message: 'Please correct the highlighted fields', errors });
    }

    const [result] = await pool.query(
      `INSERT INTO networking_job_seekers (
        user_id, given_name, citizenship, authorized_countries, email, telephone, hse_experience,
        cv_file_path, credentials_file_path, advertise_text,
        feedback_text, feedback_name, feedback_country, feedback_email, feedback_phone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user?.sub ?? null,
        givenName,
        citizenship,
        authorizedCountries,
        email.toLowerCase(),
        telephone,
        hseExperience,
        relPath(cvFile),
        relPath(credFile),
        clean(req.body.advertiseText) || null,
        clean(req.body.feedbackText) || null,
        clean(req.body.feedbackName) || null,
        clean(req.body.feedbackCountry) || null,
        feedbackEmail.toLowerCase() || null,
        feedbackPhone || null,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Profile submitted successfully',
      jobSeeker: { id: result.insertId },
    });
  } catch (error) {
    return next(error);
  }
};

const createRecruiter = async (req, res, next) => {
  try {
    const fields = {
      companyName: clean(req.body.companyName),
      contactPerson: clean(req.body.contactPerson),
      jobPosition: clean(req.body.jobPosition),
      duration: clean(req.body.duration),
      email: clean(req.body.email),
      jobDescription: clean(req.body.jobDescription),
      jobLocation: clean(req.body.jobLocation),
      requirement: clean(req.body.requirement),
      provinceCity: clean(req.body.provinceCity),
      telephone: clean(req.body.telephone),
    };

    const labels = {
      companyName: 'Name of Recruiting Company',
      contactPerson: 'Contact Person Name',
      jobPosition: 'Job Position',
      duration: 'Duration',
      email: 'Email',
      jobDescription: 'Job Description',
      jobLocation: 'Job Location / Country',
      requirement: 'Requirement',
      provinceCity: 'Province / City',
      telephone: 'Telephone',
    };

    const errors = {};
    for (const [key, value] of Object.entries(fields)) {
      if (!value) errors[key] = `${labels[key]} is required.`;
    }
    if (fields.email && !isValidEmail(fields.email)) {
      errors.email = 'Enter a valid email address.';
    }
    if (fields.telephone && !isValidPhone(fields.telephone)) {
      errors.telephone = 'Enter a valid phone number (6–15 digits).';
    }

    if (Object.keys(errors).length) {
      return res.status(400).json({ success: false, message: 'Please correct the highlighted fields', errors });
    }

    const [result] = await pool.query(
      `INSERT INTO networking_recruiters (
        user_id, company_name, contact_person, job_position, duration, email,
        job_description, job_location, requirement, province_city, telephone
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user?.sub ?? null,
        fields.companyName,
        fields.contactPerson,
        fields.jobPosition,
        fields.duration,
        fields.email.toLowerCase(),
        fields.jobDescription,
        fields.jobLocation,
        fields.requirement,
        fields.provinceCity,
        fields.telephone,
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Job opening submitted successfully',
      recruiter: { id: result.insertId },
    });
  } catch (error) {
    return next(error);
  }
};

// Mints a short-lived signed download URL for a job-seeker's CV or credentials
// file (admin-gated at the route). kind is chosen from a fixed column set.
const getJobSeekerFileUrl = async (req, res, next) => {
  try {
    const column = req.query.kind === 'credentials' ? 'credentials_file_path' : 'cv_file_path';
    const [rows] = await pool.query(
      `SELECT ${column} AS filePath FROM networking_job_seekers WHERE id = ? LIMIT 1`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Job seeker not found' });
    }
    if (!rows[0].filePath) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    return res.json({ success: true, token: signFileToken(rows[0].filePath) });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createJobSeeker,
  createRecruiter,
  getJobSeekerFileUrl,
};
