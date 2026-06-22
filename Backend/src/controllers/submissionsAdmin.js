const { pool } = require('../config/db');

// Shared lifecycle states for all public-submission inboxes.
const SUBMISSION_STATUSES = ['new', 'reviewed', 'contacted', 'archived'];

const escapeLike = (s) => s.replace(/[%_\\]/g, (m) => `\\${m}`);

// Factory that produces admin list + update handlers for a submission table,
// so contact / consulting / PPE / job-seekers / recruiters share one tested
// implementation (paginated, status-filterable, searchable, audit-aligned).
// `table`, `selectColumns`, `searchColumns` are server-defined constants — never
// user input — so they are safe to interpolate; all user values are parameterised.
function makeSubmissionAdmin({ table, selectColumns, searchColumns }) {
  const list = async (req, res, next) => {
    try {
      const conditions = [];
      const params = [];

      const { status, q } = req.query;
      if (status && SUBMISSION_STATUSES.includes(status)) {
        conditions.push('status = ?');
        params.push(status);
      }
      if (q && q.trim()) {
        const term = `%${escapeLike(q.trim())}%`;
        conditions.push(`(${searchColumns.map((c) => `${c} LIKE ?`).join(' OR ')})`);
        searchColumns.forEach(() => params.push(term));
      }

      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
      const offset = (page - 1) * pageSize;

      const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM ${table} ${where}`, params);
      const total = Number(countRows[0].total) || 0;

      const [rows] = await pool.query(
        `SELECT ${selectColumns} FROM ${table} ${where} ORDER BY created_at DESC LIMIT ${pageSize} OFFSET ${offset}`,
        params
      );

      return res.json({ success: true, items: rows, total, page, pageSize });
    } catch (error) {
      return next(error);
    }
  };

  const update = async (req, res, next) => {
    try {
      const { status, adminNotes } = req.body;

      if (status !== undefined && !SUBMISSION_STATUSES.includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
      }

      const updates = [];
      const values = [];

      if (status !== undefined) {
        updates.push('status = ?', 'reviewed_by = ?', 'reviewed_at = CURRENT_TIMESTAMP');
        values.push(status, req.user.sub);
      }
      if (adminNotes !== undefined) {
        updates.push('admin_notes = ?');
        values.push(typeof adminNotes === 'string' && adminNotes.trim() ? adminNotes.trim() : null);
      }

      if (updates.length === 0) {
        return res.status(400).json({ success: false, message: 'No updates provided' });
      }

      values.push(req.params.id);
      const [result] = await pool.query(`UPDATE ${table} SET ${updates.join(', ')} WHERE id = ?`, values);
      if (result.affectedRows === 0) {
        return res.status(404).json({ success: false, message: 'Submission not found' });
      }

      const [rows] = await pool.query(`SELECT ${selectColumns} FROM ${table} WHERE id = ? LIMIT 1`, [req.params.id]);
      return res.json({ success: true, item: rows[0] });
    } catch (error) {
      return next(error);
    }
  };

  return { list, update };
}

module.exports = { makeSubmissionAdmin, SUBMISSION_STATUSES };
