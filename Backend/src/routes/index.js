const { Router } = require('express');

const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const trainingRoutes = require('./trainingRoutes');
const networkingRoutes = require('./networkingRoutes');
const contactRoutes = require('./contactRoutes');

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/training', trainingRoutes);
router.use('/networking', networkingRoutes);
router.use('/contact', contactRoutes);

module.exports = router;
