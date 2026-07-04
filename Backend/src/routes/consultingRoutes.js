const { Router } = require('express');
const multer = require('multer');

const { createConsultingInquiry } = require('../controllers/consultingController');
const { formLimiter } = require('../middleware/rateLimiters');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { makeSubmissionAdmin } = require('../controllers/submissionsAdmin');

const router = Router();
const admin = [requireAuth, requireAdmin];

// The consulting drawer submits multipart/form-data (FormData) with no files,
// so multer().none() is used to parse the text fields into req.body.
const parseForm = multer().none();

const consultingAdmin = makeSubmissionAdmin({
  table: 'consulting_inquiries',
  selectColumns:
    'id, service_id AS serviceId, delivery_mode AS deliveryMode, first_name AS firstName, ' +
    'middle_name AS middleName, last_name AS lastName, email, phone, organization, role_title AS roleTitle, ' +
    'location, project_description AS projectDescription, preferred_timeline AS preferredTimeline, status, ' +
    'admin_notes AS adminNotes, reviewed_by AS reviewedBy, reviewed_at AS reviewedAt, created_at AS createdAt',
  searchColumns: ['first_name', 'middle_name', 'last_name', 'email'],
});

router.post('/inquiries', formLimiter, parseForm, optionalAuth, createConsultingInquiry);

router.get('/admin/inquiries', ...admin, consultingAdmin.list);
router.patch('/admin/inquiries/:id', ...admin, consultingAdmin.update);

module.exports = router;
