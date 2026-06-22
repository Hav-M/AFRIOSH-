const { Router } = require('express');

const { createJobSeeker, createRecruiter, getJobSeekerFileUrl } = require('../controllers/networkingController');
const { uploadDocs } = require('../middleware/uploadDocs');
const { formLimiter } = require('../middleware/rateLimiters');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { makeSubmissionAdmin } = require('../controllers/submissionsAdmin');

const router = Router();
const admin = [requireAuth, requireAdmin];

const jobSeekerUpload = uploadDocs.fields([
  { name: 'cv', maxCount: 1 },
  { name: 'credentials', maxCount: 1 },
]);

const jobSeekerAdmin = makeSubmissionAdmin({
  table: 'networking_job_seekers',
  selectColumns:
    'id, given_name AS givenName, citizenship, authorized_countries AS authorizedCountries, email, ' +
    'telephone, hse_experience AS hseExperience, cv_file_path AS cvFilePath, ' +
    'credentials_file_path AS credentialsFilePath, advertise_text AS advertiseText, ' +
    'feedback_text AS feedbackText, feedback_name AS feedbackName, feedback_email AS feedbackEmail, ' +
    'feedback_phone AS feedbackPhone, status, admin_notes AS adminNotes, reviewed_by AS reviewedBy, ' +
    'reviewed_at AS reviewedAt, created_at AS createdAt',
  searchColumns: ['given_name', 'email', 'citizenship'],
});

const recruiterAdmin = makeSubmissionAdmin({
  table: 'networking_recruiters',
  selectColumns:
    'id, company_name AS companyName, contact_person AS contactPerson, job_position AS jobPosition, ' +
    'duration, email, job_description AS jobDescription, job_location AS jobLocation, requirement, ' +
    'province_city AS provinceCity, telephone, status, admin_notes AS adminNotes, ' +
    'reviewed_by AS reviewedBy, reviewed_at AS reviewedAt, created_at AS createdAt',
  searchColumns: ['company_name', 'contact_person', 'email'],
});

// Public submissions
router.post('/job-seekers', formLimiter, jobSeekerUpload, optionalAuth, createJobSeeker);
router.post('/recruiters', formLimiter, optionalAuth, createRecruiter);

// Admin inboxes
router.get('/admin/job-seekers', ...admin, jobSeekerAdmin.list);
router.patch('/admin/job-seekers/:id', ...admin, jobSeekerAdmin.update);
router.get('/admin/job-seekers/:id/file-url', ...admin, getJobSeekerFileUrl);
router.get('/admin/recruiters', ...admin, recruiterAdmin.list);
router.patch('/admin/recruiters/:id', ...admin, recruiterAdmin.update);

module.exports = router;
