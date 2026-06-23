const { Router } = require('express');

const {
  listPublicCatalog,
  createEnrollment,
  listEnrollments,
  getEnrollment,
  updateEnrollment,
  getDashboardStats,
  getEnrollmentProofUrl,
  listMyEnrollments,
  getMyEnrollment,
} = require('../controllers/trainingController');
const {
  listAdminCourses,
  getAdminCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  listAdminSessions,
  createSession,
  updateSession,
  deleteSession,
  getPaymentStats,
  getFinanceStats,
} = require('../controllers/trainingAdminController');
const { requireAuth, optionalAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { uploadProof } = require('../middleware/uploadProof');
const { formLimiter } = require('../middleware/rateLimiters');

const router = Router();
const admin = [requireAuth, requireAdmin];

router.get('/catalog', listPublicCatalog);
router.post('/enrollments', formLimiter, uploadProof.single('screenshot'), optionalAuth, createEnrollment);

router.get('/my-enrollments', requireAuth, listMyEnrollments);
router.get('/my-enrollments/:id', requireAuth, getMyEnrollment);

router.get('/admin/stats', ...admin, getDashboardStats);
router.get('/admin/payments/stats', ...admin, getPaymentStats);
router.get('/admin/finance/stats', ...admin, getFinanceStats);

router.get('/admin/courses', ...admin, listAdminCourses);
router.post('/admin/courses', ...admin, createCourse);
router.get('/admin/courses/:id', ...admin, getAdminCourse);
router.patch('/admin/courses/:id', ...admin, updateCourse);
router.delete('/admin/courses/:id', ...admin, deleteCourse);

router.get('/admin/sessions', ...admin, listAdminSessions);
router.post('/admin/courses/:courseId/sessions', ...admin, createSession);
router.patch('/admin/sessions/:id', ...admin, updateSession);
router.delete('/admin/sessions/:id', ...admin, deleteSession);

router.get('/admin/enrollments', ...admin, listEnrollments);
router.get('/admin/enrollments/:id', ...admin, getEnrollment);
router.get('/admin/enrollments/:id/proof-url', ...admin, getEnrollmentProofUrl);
router.patch('/admin/enrollments/:id', ...admin, updateEnrollment);

module.exports = router;
