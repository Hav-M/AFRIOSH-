const { Router } = require('express');

const healthRoutes = require('./healthRoutes');
const authRoutes = require('./authRoutes');
const trainingRoutes = require('./trainingRoutes');
const networkingRoutes = require('./networkingRoutes');
const contactRoutes = require('./contactRoutes');
const consultingRoutes = require('./consultingRoutes');
const ppeRoutes = require('./ppeRoutes');
const fileRoutes = require('./fileRoutes');

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/training', trainingRoutes);
router.use('/networking', networkingRoutes);
router.use('/contact', contactRoutes);
router.use('/consulting', consultingRoutes);
router.use('/ppe', ppeRoutes);
router.use('/files', fileRoutes);

module.exports = router;
