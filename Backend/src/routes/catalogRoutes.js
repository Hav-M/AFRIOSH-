const { Router } = require('express');

const {
  listPublicServices,
  listPublicPpe,
  listAdminServices,
  getAdminService,
  createService,
  updateService,
  deleteService,
  listAdminPpe,
  createPpeProduct,
  updatePpeProduct,
  deletePpeProduct,
} = require('../controllers/catalogController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');

const router = Router();
const admin = [requireAuth, requireAdmin];

// Public reads (drive the website browse/detail pages)
router.get('/services', listPublicServices);
router.get('/ppe', listPublicPpe);

// Admin: services
router.get('/admin/services', ...admin, listAdminServices);
router.post('/admin/services', ...admin, createService);
router.get('/admin/services/:id', ...admin, getAdminService);
router.patch('/admin/services/:id', ...admin, updateService);
router.delete('/admin/services/:id', ...admin, deleteService);

// Admin: PPE products
router.get('/admin/ppe', ...admin, listAdminPpe);
router.post('/admin/ppe', ...admin, createPpeProduct);
router.patch('/admin/ppe/:id', ...admin, updatePpeProduct);
router.delete('/admin/ppe/:id', ...admin, deletePpeProduct);

module.exports = router;
