const { Router } = require('express');

const { createContactMessage } = require('../controllers/contactController');
const { formLimiter } = require('../middleware/rateLimiters');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { makeSubmissionAdmin } = require('../controllers/submissionsAdmin');

const router = Router();
const admin = [requireAuth, requireAdmin];

const contactAdmin = makeSubmissionAdmin({
  table: 'contact_messages',
  selectColumns:
    'id, name, email, phone, company, subject, message, status, ' +
    'admin_notes AS adminNotes, reviewed_by AS reviewedBy, reviewed_at AS reviewedAt, created_at AS createdAt',
  searchColumns: ['name', 'email', 'subject'],
});

router.post('/messages', formLimiter, optionalAuth, createContactMessage);

router.get('/admin/messages', ...admin, contactAdmin.list);
router.patch('/admin/messages/:id', ...admin, contactAdmin.update);

module.exports = router;
