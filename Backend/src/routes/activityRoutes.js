const { Router } = require('express');

const { recentActivity } = require('../controllers/activityController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');

const router = Router();

router.get('/recent-activity', requireAuth, requireAdmin, recentActivity);

module.exports = router;
