const { Router } = require('express');

const {
  listPublicMethods,
  listAdminMethods,
  createMethod,
  updateMethod,
  deleteMethod,
} = require('../controllers/paymentController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { uploadLogo } = require('../middleware/uploadPaymentLogo');

const router = Router();
const admin = [requireAuth, requireAdmin];

router.get('/methods', listPublicMethods);

router.get('/admin/methods', ...admin, listAdminMethods);
router.post('/admin/methods', ...admin, uploadLogo.single('logo'), createMethod);
router.patch('/admin/methods/:id', ...admin, uploadLogo.single('logo'), updateMethod);
router.delete('/admin/methods/:id', ...admin, deleteMethod);

module.exports = router;
