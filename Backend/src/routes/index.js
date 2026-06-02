const { Router } = require('express');

const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const trainingRoutes = require('./trainingRoutes');

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/training', trainingRoutes);

module.exports = router;
