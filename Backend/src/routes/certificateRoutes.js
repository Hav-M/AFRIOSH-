// Digital training certificates. Every admin route checks the admin role on
// the server, and every trainer route checks for an approved trainer.
const { Router } = require('express');

const {
  listTrainers,
  approveTrainer,
  rejectTrainer,
  myTrainerStatus,
  myTrainerSummary,
} = require('../controllers/certTrainerAccountsController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { requireTrainer } = require('../middleware/requireTrainer');

const router = Router();
const admin = [requireAuth, requireAdmin];
const trainer = [requireAuth, requireTrainer];

// ── Trainer (own account; approval not required to check status) ──
router.get('/trainer/status', requireAuth, myTrainerStatus);

// ── Trainer area (approved trainers only) ──
router.get('/trainer/summary', ...trainer, myTrainerSummary);

// ── Admin: trainer accounts ──
router.get('/admin/trainers', ...admin, listTrainers);
router.post('/admin/trainers/:id/approve', ...admin, approveTrainer);
router.post('/admin/trainers/:id/reject', ...admin, rejectTrainer);

module.exports = router;
