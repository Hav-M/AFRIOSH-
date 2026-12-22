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
const lists = require('../controllers/certListsController');
const { uploadCertificateImage } = require('../services/certificateAssets');

const router = Router();
const admin = [requireAuth, requireAdmin];
const trainer = [requireAuth, requireTrainer];

// One optional image field; any upload problem becomes a clear 400 message.
const imageUpload = (field) => (req, res, next) =>
  uploadCertificateImage.single(field)(req, res, (err) => {
    if (!err) return next();
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'The image is too large (2 MB at most).'
      : 'Upload one image file (PNG or JPG).';
    return res.status(400).json({ success: false, message });
  });

// ── Trainer (own account; approval not required to check status) ──
router.get('/trainer/status', requireAuth, myTrainerStatus);

// ── Trainer area (approved trainers only) ──
router.get('/trainer/summary', ...trainer, myTrainerSummary);

// ── Admin: trainer accounts ──
router.get('/admin/trainers', ...admin, listTrainers);
router.post('/admin/trainers/:id/approve', ...admin, approveTrainer);
router.post('/admin/trainers/:id/reject', ...admin, rejectTrainer);

// ── Admin: lists (trainings, partners, locations) ──
router.get('/admin/trainings', ...admin, lists.listTrainings);
router.post('/admin/trainings', ...admin, lists.createTraining);
router.patch('/admin/trainings/:id', ...admin, lists.updateTraining);

router.get('/admin/partners', ...admin, lists.listPartners);
router.post('/admin/partners', ...admin, imageUpload('logo'), lists.createPartner);
router.patch('/admin/partners/:id', ...admin, imageUpload('logo'), lists.updatePartner);
router.get('/admin/partners/:id/logo', ...admin, lists.partnerLogo);

router.get('/admin/locations', ...admin, lists.listLocations);
router.post('/admin/locations', ...admin, lists.createLocation);
router.patch('/admin/locations/:id', ...admin, lists.updateLocation);

module.exports = router;
