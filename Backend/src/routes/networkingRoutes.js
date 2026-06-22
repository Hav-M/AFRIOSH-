const { Router } = require('express');

const { createJobSeeker, createRecruiter } = require('../controllers/networkingController');
const { uploadDocs } = require('../middleware/uploadDocs');

const router = Router();

const jobSeekerUpload = uploadDocs.fields([
  { name: 'cv', maxCount: 1 },
  { name: 'credentials', maxCount: 1 },
]);

router.post('/job-seekers', jobSeekerUpload, createJobSeeker);
router.post('/recruiters', createRecruiter);

module.exports = router;
