const { pool } = require('../config/db');

// Re-verify admin status against the live database rather than trusting the
// `role` claim baked into the (up-to-7-day) JWT. A downgraded or deleted user
// loses admin access immediately, even with a still-valid token.
const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user || !req.user.sub) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const [rows] = await pool.query('SELECT role FROM users WHERE id = ? LIMIT 1', [req.user.sub]);

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }
    if (rows[0].role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required' });
    }

    // Keep req.user in sync with the live role for downstream handlers.
    req.user.role = rows[0].role;
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  requireAdmin,
};
