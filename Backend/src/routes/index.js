const { Router } = require('express');

const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);

module.exports = router;
