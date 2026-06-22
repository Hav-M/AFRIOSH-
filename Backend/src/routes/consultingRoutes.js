const { Router } = require('express');
const multer = require('multer');

const { createConsultingInquiry } = require('../controllers/consultingController');
const { formLimiter } = require('../middleware/rateLimiters');

const router = Router();

// The consulting drawer submits multipart/form-data (FormData) with no files,
// so multer().none() is used to parse the text fields into req.body.
const parseForm = multer().none();

router.post('/inquiries', formLimiter, parseForm, createConsultingInquiry);

module.exports = router;
