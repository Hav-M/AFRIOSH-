const { Router } = require('express');

const { createJobSeeker, createRecruiter } = require('../controllers/networkingController');
const { uploadDocs } = require('../middleware/uploadDocs');
const { formLimiter } = require('../middleware/rateLimiters');

const router = Router();

const jobSeekerUpload = uploadDocs.fields([
  { name: 'cv', maxCount: 1 },
  { name: 'credentials', maxCount: 1 },
]);

router.post('/job-seekers', formLimiter, jobSeekerUpload, createJobSeeker);
router.post('/recruiters', formLimiter, createRecruiter);

module.exports = router;
