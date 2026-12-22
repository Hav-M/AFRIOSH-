const { Router } = require('express');

const { register, registerTrainer, me, login } = require('../controllers/authController');
const {
  updateProfile,
  changePassword,
  mySubmissions,
  forgotPassword,
  resetPassword,
} = require('../controllers/accountController');
const {
  listUsers,
  createUser,
  updateUser,
  adminResetPassword,
} = require('../controllers/usersAdminController');
const { requireAuth } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/requireAdmin');
const { authLimiter, forgotPasswordLimiter, registerLimiter } = require('../middleware/rateLimiters');

const router = Router();

// ── Public auth ──
router.post('/register', registerLimiter, register);
router.post('/register-trainer', registerLimiter, registerTrainer);
router.post('/login', authLimiter, login);
router.post('/forgot-password', forgotPasswordLimiter, forgotPassword);
router.post('/reset-password', authLimiter, resetPassword);

// ── Signed-in account (self-service) ──
router.get('/me', requireAuth, me);
router.patch('/profile', requireAuth, updateProfile);
router.post('/change-password', authLimiter, requireAuth, changePassword);
router.get('/my-submissions', requireAuth, mySubmissions);

// ── Admin user management ──
router.get('/admin/users', requireAuth, requireAdmin, listUsers);
router.post('/admin/users', requireAuth, requireAdmin, createUser);
router.patch('/admin/users/:id', requireAuth, requireAdmin, updateUser);
router.post('/admin/users/:id/reset-password', requireAuth, requireAdmin, adminResetPassword);

module.exports = router;
