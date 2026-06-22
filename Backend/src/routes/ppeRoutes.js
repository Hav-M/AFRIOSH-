const { Router } = require('express');

const { createPpeInquiry } = require('../controllers/ppeController');
const { formLimiter } = require('../middleware/rateLimiters');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { makeSubmissionAdmin } = require('../controllers/submissionsAdmin');

const router = Router();
const admin = [requireAuth, requireAdmin];

const ppeAdmin = makeSubmissionAdmin({
  table: 'ppe_inquiries',
  selectColumns:
    'id, item_name AS itemName, item_category AS itemCategory, full_name AS fullName, email, phone, ' +
    'company, quantity, message, status, admin_notes AS adminNotes, reviewed_by AS reviewedBy, ' +
    'reviewed_at AS reviewedAt, created_at AS createdAt',
  searchColumns: ['full_name', 'email', 'item_name'],
});

router.post('/inquiries', formLimiter, optionalAuth, createPpeInquiry);

router.get('/admin/inquiries', ...admin, ppeAdmin.list);
router.patch('/admin/inquiries/:id', ...admin, ppeAdmin.update);

module.exports = router;
