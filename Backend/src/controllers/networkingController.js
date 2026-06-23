const path = require('path');

const { prisma } = require('../config/db');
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

    const created = await prisma.networkingJobSeeker.create({
      data: {
        givenName,
        citizenship,
        authorizedCountries,
        email: email.toLowerCase(),
        telephone,
        hseExperience,
        cvFilePath: relPath(cvFile),
        credentialsFilePath: relPath(credFile),
        advertiseText: clean(req.body.advertiseText) || null,
        feedbackText: clean(req.body.feedbackText) || null,
        feedbackName: clean(req.body.feedbackName) || null,
        feedbackCountry: clean(req.body.feedbackCountry) || null,
        feedbackEmail: feedbackEmail.toLowerCase() || null,
        feedbackPhone: feedbackPhone || null,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Profile submitted successfully',
      jobSeeker: { id: created.id },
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

    const created = await prisma.networkingRecruiter.create({
      data: {
        companyName: fields.companyName,
        contactPerson: fields.contactPerson,
        jobPosition: fields.jobPosition,
        duration: fields.duration,
        email: fields.email.toLowerCase(),
        jobDescription: fields.jobDescription,
        jobLocation: fields.jobLocation,
        requirement: fields.requirement,
        provinceCity: fields.provinceCity,
        telephone: fields.telephone,
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Job opening submitted successfully',
      recruiter: { id: created.id },
    });
  } catch (error) {
    return next(error);
  }
};

const getJobSeekerFileUrl = async (req, res, next) => {
  try {
    const record = await prisma.networkingJobSeeker.findUnique({
      where: { id: Number(req.params.id) },
      select: { cvFilePath: true, credentialsFilePath: true },
    });

    if (!record) {
      return res.status(404).json({ success: false, message: 'Job seeker not found' });
    }

    const filePath = req.query.kind === 'credentials' ? record.credentialsFilePath : record.cvFilePath;
    if (!filePath) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }

    return res.json({ success: true, token: signFileToken(filePath) });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createJobSeeker,
  createRecruiter,
  getJobSeekerFileUrl,
};
