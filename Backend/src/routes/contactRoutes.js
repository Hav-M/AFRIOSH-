const { Router } = require('express');

const { createContactMessage } = require('../controllers/contactController');

const router = Router();

router.post('/messages', createContactMessage);

module.exports = router;
