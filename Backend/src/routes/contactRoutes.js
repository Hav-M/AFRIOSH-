const { Router } = require('express');

const { createContactMessage } = require('../controllers/contactController');
const { formLimiter } = require('../middleware/rateLimiters');

const router = Router();

router.post('/messages', formLimiter, createContactMessage);

module.exports = router;
