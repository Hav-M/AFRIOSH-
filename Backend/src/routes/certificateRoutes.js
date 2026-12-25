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
const trainerAccounts = require('../controllers/certTrainerAccountsController');
const submissions = require('../controllers/certTrainerSubmissionsController');
const review = require('../controllers/certReviewController');
const certSettings = require('../controllers/certSettingsController');
const issue = require('../controllers/certIssueController');
const { verifyCertificate } = require('../controllers/certVerifyController');
const { verifyLimiter } = require('../middleware/rateLimiters');
const { uploadCertificateImage, uploadDesignImage } = require('../services/certificateAssets');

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

// The certificate design (a full-page image, up to 5 MB).
const designUpload = (req, res, next) =>
  uploadDesignImage.single('design')(req, res, (err) => {
    if (!err) return next();
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? 'The design image is too large (5 MB at most).'
      : 'Upload one image file (PNG or JPG).';
    return res.status(400).json({ success: false, message });
  });

// ── Public: verification page (no login, rate-limited) ──
router.get('/verify/:code', verifyLimiter, verifyCertificate);

// ── Trainer (own account; approval not required to check status) ──
router.get('/trainer/status', requireAuth, myTrainerStatus);

// ── Trainer area (approved trainers only) ──
router.get('/trainer/summary', ...trainer, myTrainerSummary);
router.get('/trainer/options', ...trainer, submissions.options);
router.get('/trainer/batches', ...trainer, submissions.listBatches);
router.post('/trainer/batches', ...trainer, submissions.createBatch);
router.get('/trainer/batches/:id', ...trainer, submissions.getBatch);
router.patch('/trainer/batches/:id', ...trainer, submissions.updateBatch);
router.post('/trainer/batches/:id/trainees', ...trainer, submissions.addTrainees);
router.patch('/trainer/records/:id', ...trainer, submissions.resubmitRecord);

// ── Admin: review ──
router.get('/admin/records', ...admin, review.listRecords);
router.get('/admin/records/:id', ...admin, review.getRecord);
router.patch('/admin/records/:id', ...admin, review.updateRecord);
router.post('/admin/records/:id/return', ...admin, review.returnRecord);
router.patch('/admin/batches/:id', ...admin, review.updateBatch);
router.get('/admin/records/:id/preview', ...admin, certSettings.recordPreview);

// ── Admin: approval and issued certificates ──
router.post('/admin/records/:id/approve', ...admin, issue.approve);
router.post('/admin/records/:id/resend-email', ...admin, issue.resendEmail);
router.post('/admin/records/:id/correct', ...admin, issue.correct);
router.post('/admin/records/:id/revoke', ...admin, issue.revoke);
router.get('/admin/records/:id/certificate', ...admin, issue.certificatePdf);

// ── Admin: emails to trainees ──
router.get('/admin/email-templates', ...admin, issue.listTemplates);
router.put('/admin/email-templates/:type', ...admin, issue.updateTemplate);
router.post('/admin/email-templates/:type/preview', ...admin, issue.previewTemplate);

// ── Admin: certificate settings (signature, caption, contact details) ──
router.get('/admin/settings', ...admin, certSettings.getCertificateSettings);
router.patch('/admin/settings', ...admin, certSettings.updateCertificateSettings);
router.post('/admin/settings/signature', ...admin, imageUpload('signature'), certSettings.uploadSignature);
router.get('/admin/settings/signature', ...admin, certSettings.signatureImage);
router.get('/admin/certificate-sample', ...admin, certSettings.certificateSample);
router.post('/admin/settings/design', ...admin, designUpload, certSettings.uploadDesign);
router.delete('/admin/settings/design', ...admin, certSettings.removeDesign);
router.get('/admin/settings/design', ...admin, certSettings.designImage);
router.get('/admin/certificate-layout-guide', ...admin, certSettings.layoutGuide);
router.get('/admin/settings/wording', ...admin, certSettings.getCertificateWording);
router.patch('/admin/settings/wording', ...admin, certSettings.updateCertificateWording);

// ── Admin: trainer accounts ──
router.get('/admin/trainers', ...admin, listTrainers);
router.post('/admin/trainers/:id/approve', ...admin, approveTrainer);
router.post('/admin/trainers/:id/reject', ...admin, rejectTrainer);
router.post('/admin/trainers', ...admin, trainerAccounts.createTrainer);
router.post('/admin/trainers/:id/invite', ...admin, trainerAccounts.resendInvitation);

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
