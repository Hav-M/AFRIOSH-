const crypto = require('crypto');

const { pool } = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/password');
const { sendMail } = require('../utils/email');
const { getAppUrl } = require('../config/env');
const { signToken } = require('../utils/authToken');

const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
const RESET_TTL_MINUTES = 60;

// ── Self-service profile ────────────────────────────────────────────────────
const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.sub;
    const { firstName, middleName, lastName, phone, email } = req.body;

    const updates = [];
    const values = [];

    if (firstName !== undefined) {
      if (!String(firstName).trim()) return res.status(400).json({ success: false, message: 'First name cannot be empty' });
      updates.push('first_name = ?'); values.push(String(firstName).trim());
    }
    if (middleName !== undefined) {
      if (!String(middleName).trim()) return res.status(400).json({ success: false, message: 'Middle name cannot be empty' });
      updates.push('middle_name = ?'); values.push(String(middleName).trim());
    }
    if (lastName !== undefined) {
      if (!String(lastName).trim()) return res.status(400).json({ success: false, message: 'Last name cannot be empty' });
      updates.push('last_name = ?'); values.push(String(lastName).trim());
    }
    if (phone !== undefined) {
      updates.push('phone = ?'); values.push(String(phone).trim() || null);
    }
    if (email !== undefined) {
      const normalized = String(email).trim().toLowerCase();
      if (!normalized) return res.status(400).json({ success: false, message: 'Email cannot be empty' });
      const [dupe] = await pool.query('SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1', [normalized, userId]);
      if (dupe.length) return res.status(409).json({ success: false, message: 'Email is already registered' });
      updates.push('email = ?'); values.push(normalized);
    }

    if (!updates.length) return res.status(400).json({ success: false, message: 'No updatable fields provided' });

    values.push(userId);
    await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);

    const [rows] = await pool.query(
      'SELECT id, first_name AS firstName, middle_name AS middleName, last_name AS lastName, email, phone, role, is_active AS isActive, last_login_at AS lastLoginAt, created_at AS createdAt FROM users WHERE id = ? LIMIT 1',
      [userId]
    );
    return res.json({ success: true, user: rows[0] });
  } catch (error) {
    return next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.sub;
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'currentPassword and newPassword are required' });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long' });
    }
    const [rows] = await pool.query('SELECT id, email, role, password_hash AS passwordHash FROM users WHERE id = ? LIMIT 1', [userId]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });

    const ok = await comparePassword(currentPassword, rows[0].passwordHash);
    if (!ok) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    const newHash = await hashPassword(newPassword);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, userId]);
    // Every older login pass stops working; this device gets a fresh one.
    return res.json({ success: true, message: 'Password changed successfully', token: signToken(rows[0], newHash) });
  } catch (error) {
    return next(error);
  }
};

// ── The signed-in user's own submissions across every channel ────────────────
const mySubmissions = async (req, res, next) => {
  try {
    const uid = req.user.sub;
    const [enrollments] = await pool.query(
      `SELECT e.id, e.reference_code AS referenceCode, e.status, e.payment_method AS paymentMethod,
              e.created_at AS createdAt, c.title AS courseTitle
       FROM training_enrollments e
       LEFT JOIN training_courses c ON c.id = e.course_id
       WHERE e.user_id = ? ORDER BY e.created_at DESC`,
      [uid]
    );
    const [consulting] = await pool.query(
      `SELECT id, service_id AS serviceId, delivery_mode AS deliveryMode, status, created_at AS createdAt
       FROM consulting_inquiries WHERE user_id = ? ORDER BY created_at DESC`,
      [uid]
    );
    const [ppe] = await pool.query(
      `SELECT id, item_name AS itemName, item_category AS itemCategory, quantity, status, created_at AS createdAt
       FROM ppe_inquiries WHERE user_id = ? ORDER BY created_at DESC`,
      [uid]
    );
    const [contact] = await pool.query(
      `SELECT id, subject, status, created_at AS createdAt
       FROM contact_messages WHERE user_id = ? ORDER BY created_at DESC`,
      [uid]
    );
    const [jobSeekers] = await pool.query(
      `SELECT id, given_name AS givenName, status, created_at AS createdAt
       FROM networking_job_seekers WHERE user_id = ? ORDER BY created_at DESC`,
      [uid]
    );
    const [recruiters] = await pool.query(
      `SELECT id, company_name AS companyName, job_position AS jobPosition, status, created_at AS createdAt
       FROM networking_recruiters WHERE user_id = ? ORDER BY created_at DESC`,
      [uid]
    );
    return res.json({ success: true, submissions: { enrollments, consulting, ppe, contact, jobSeekers, recruiters } });
  } catch (error) {
    return next(error);
  }
};

// ── Forgot / reset password ──────────────────────────────────────────────────

// Creates a single-use link token for setting a password (password resets and
// trainer invitations). Any earlier unused link for the user stops working.
// Returns the raw token for the link; only its hash is stored.
async function issuePasswordToken(userId, ttlMinutes = RESET_TTL_MINUTES) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = sha256(rawToken);
  // Expiry is computed in SQL (NOW() + interval) so it stays consistent with
  // the NOW() used at verification, regardless of app/DB timezone differences.
  await pool.query('UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE user_id = ? AND used_at IS NULL', [userId]);
  await pool.query(
    'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL ? MINUTE))',
    [userId, tokenHash, ttlMinutes]
  );
  return rawToken;
}

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    // Always respond the same way to avoid leaking which emails are registered.
    const genericResponse = () =>
      res.json({ success: true, message: 'If that email is registered, a reset link has been sent.' });

    if (!email || !String(email).trim()) return genericResponse();
    const normalized = String(email).trim().toLowerCase();

    const [rows] = await pool.query('SELECT id, is_active AS isActive FROM users WHERE email = ? LIMIT 1', [normalized]);
    if (!rows.length || rows[0].isActive === 0) return genericResponse();

    const userId = rows[0].id;
    const rawToken = await issuePasswordToken(userId, RESET_TTL_MINUTES);

    const resetUrl = `${getAppUrl()}/reset-password?token=${rawToken}`;
    await sendMail({
      to: normalized,
      subject: 'Reset your Afriosh password',
      text: `You requested a password reset. Use the link below within ${RESET_TTL_MINUTES} minutes:\n\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    });

    return genericResponse();
  } catch (error) {
    return next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ success: false, message: 'token and newPassword are required' });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long' });
    }
    const tokenHash = sha256(String(token));
    const [rows] = await pool.query(
      'SELECT id, user_id AS userId FROM password_reset_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() LIMIT 1',
      [tokenHash]
    );
    if (!rows.length) {
      return res.status(400).json({ success: false, message: 'This reset link is invalid or has expired' });
    }
    const { id: tokenId, userId } = rows[0];
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPassword(newPassword), userId]);
    await pool.query('UPDATE password_reset_tokens SET used_at = CURRENT_TIMESTAMP WHERE id = ?', [tokenId]);
    // Which sign-in page to point to afterwards (learner, trainer or admin).
    const [[u]] = await pool.query('SELECT role FROM users WHERE id = ?', [userId]);
    const portal = u && u.role === 'admin' ? 'admin' : u && u.role === 'trainer' ? 'trainer' : 'learner';
    return res.json({ success: true, message: 'Password has been reset. You can now sign in.', portal });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  updateProfile,
  changePassword,
  mySubmissions,
  forgotPassword,
  resetPassword,
  issuePasswordToken,
};
