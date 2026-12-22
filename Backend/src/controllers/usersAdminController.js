const crypto = require('crypto');

const { pool } = require('../config/db');
const { hashPassword } = require('../utils/password');

// Roles an admin can assign here. Trainer accounts are created only through
// trainer registration and approved on the Certificates → Trainers page.
const ROLES = ['admin', 'staff', 'user'];
const FILTER_ROLES = [...ROLES, 'trainer'];
const escapeLike = (s) => s.replace(/[%_\\]/g, (m) => `\\${m}`);

const USER_COLUMNS =
  'id, first_name AS firstName, middle_name AS middleName, last_name AS lastName, email, phone, role, is_active AS isActive, last_login_at AS lastLoginAt, created_at AS createdAt';

// ── List / search / paginate ────────────────────────────────────────────────
const listUsers = async (req, res, next) => {
  try {
    const conditions = [];
    const params = [];

    const { q, role } = req.query;
    if (role && FILTER_ROLES.includes(role)) {
      conditions.push('role = ?');
      params.push(role);
    }
    if (q && q.trim()) {
      const term = `%${escapeLike(q.trim())}%`;
      conditions.push('(first_name LIKE ? OR middle_name LIKE ? OR last_name LIKE ? OR email LIKE ?)');
      params.push(term, term, term, term);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
    const offset = (page - 1) * pageSize;

    const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM users ${where}`, params);
    const total = Number(countRows[0].total) || 0;

    const [rows] = await pool.query(
      `SELECT ${USER_COLUMNS} FROM users ${where} ORDER BY created_at DESC LIMIT ${pageSize} OFFSET ${offset}`,
      params
    );
    return res.json({ success: true, items: rows, total, page, pageSize });
  } catch (error) {
    return next(error);
  }
};

// ── Create (admin-provisioned staff/admin/user) ──────────────────────────────
const createUser = async (req, res, next) => {
  try {
    const { firstName, middleName, lastName, email, password, role } = req.body;
    if (!firstName || !middleName || !lastName || !email || !password) {
      return res.status(400).json({ success: false, message: 'firstName, middleName, lastName, email and password are required' });
    }
    if (String(password).length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
    }
    const userRole = ROLES.includes(role) ? role : 'user';
    const normalized = String(email).trim().toLowerCase();

    const [dupe] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [normalized]);
    if (dupe.length) return res.status(409).json({ success: false, message: 'Email is already registered' });

    const [result] = await pool.query(
      'INSERT INTO users (first_name, middle_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
      [String(firstName).trim(), String(middleName).trim(), String(lastName).trim(), normalized, await hashPassword(password), userRole]
    );
    const [rows] = await pool.query(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, [result.insertId]);
    return res.status(201).json({ success: true, user: rows[0] });
  } catch (error) {
    return next(error);
  }
};

// ── Update role / status / profile ────────────────────────────────────────────
const updateUser = async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    const selfId = Number(req.user.sub);
    const { firstName, middleName, lastName, phone, role, isActive } = req.body;

    const updates = [];
    const values = [];

    if (firstName !== undefined && String(firstName).trim()) { updates.push('first_name = ?'); values.push(String(firstName).trim()); }
    if (middleName !== undefined && String(middleName).trim()) { updates.push('middle_name = ?'); values.push(String(middleName).trim()); }
    if (lastName !== undefined && String(lastName).trim()) { updates.push('last_name = ?'); values.push(String(lastName).trim()); }
    if (phone !== undefined) { updates.push('phone = ?'); values.push(String(phone).trim() || null); }

    if (role !== undefined) {
      if (!ROLES.includes(role)) return res.status(400).json({ success: false, message: 'Invalid role' });
      // Guard against an admin removing their own admin access (self-lockout).
      if (targetId === selfId && role !== 'admin') {
        return res.status(400).json({ success: false, message: 'You cannot change your own role' });
      }
      updates.push('role = ?'); values.push(role);
    }

    if (isActive !== undefined) {
      if (targetId === selfId && isActive === false) {
        return res.status(400).json({ success: false, message: 'You cannot deactivate your own account' });
      }
      updates.push('is_active = ?'); values.push(isActive === false ? 0 : 1);
    }

    if (!updates.length) return res.status(400).json({ success: false, message: 'No updatable fields provided' });

    values.push(targetId);
    const [result] = await pool.query(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`, values);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'User not found' });

    const [rows] = await pool.query(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?`, [targetId]);
    return res.json({ success: true, user: rows[0] });
  } catch (error) {
    return next(error);
  }
};

// ── Admin-initiated password reset (no email needed) ──────────────────────────
const adminResetPassword = async (req, res, next) => {
  try {
    const targetId = Number(req.params.id);
    const provided = req.body.newPassword;

    if (provided !== undefined && String(provided).length < 8) {
      return res.status(400).json({ success: false, message: 'Password must be at least 8 characters long' });
    }
    // Use the supplied password, or generate a random temporary one to hand back.
    const password = provided || crypto.randomBytes(9).toString('base64url');

    const [result] = await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPassword(password), targetId]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'User not found' });

    return res.json({
      success: true,
      message: 'Password reset successfully',
      temporaryPassword: provided ? undefined : password,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listUsers,
  createUser,
  updateUser,
  adminResetPassword,
};
