const { Router } = require('express');

const { createPpeInquiry } = require('../controllers/ppeController');
const { formLimiter } = require('../middleware/rateLimiters');

const router = Router();

router.post('/inquiries', formLimiter, createPpeInquiry);

module.exports = router;
