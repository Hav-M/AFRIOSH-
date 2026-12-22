const { pool } = require('../config/db');

// Recent cross-channel activity for the admin notifications feed. Normalises the
// latest rows from every public-submission table (+ enrollments) into one shape,
// and returns a count of unhandled items (status 'new' / enrollments 'pending')
// to drive the bell's alert dot.
const recentActivity = async (_req, res, next) => {
  try {
    const limit = 12;
    const union = `
      SELECT 'enrollment' AS type, id, reference_code AS label, status, created_at
        FROM training_enrollments
      UNION ALL
      SELECT 'consulting', id, CONCAT(first_name, ' ', last_name), status, created_at
        FROM consulting_inquiries
      UNION ALL
      SELECT 'ppe', id, full_name, status, created_at FROM ppe_inquiries
      UNION ALL
      SELECT 'contact', id, subject, status, created_at FROM contact_messages
      UNION ALL
      SELECT 'job-seeker', id, given_name, status, created_at FROM networking_job_seekers
      UNION ALL
      SELECT 'recruiter', id, company_name, status, created_at FROM networking_recruiters
      UNION ALL
      SELECT 'certificate', id, trainee_name, status, submitted_at
        FROM cert_records WHERE status = 'submitted'
    `;

    const [rows] = await pool.query(
      `SELECT * FROM (${union}) AS activity ORDER BY created_at DESC LIMIT ${limit}`
    );

    const [counts] = await pool.query(`
      SELECT
        (SELECT COUNT(*) FROM training_enrollments WHERE status = 'pending') +
        (SELECT COUNT(*) FROM consulting_inquiries WHERE status = 'new') +
        (SELECT COUNT(*) FROM ppe_inquiries WHERE status = 'new') +
        (SELECT COUNT(*) FROM contact_messages WHERE status = 'new') +
        (SELECT COUNT(*) FROM networking_job_seekers WHERE status = 'new') +
        (SELECT COUNT(*) FROM networking_recruiters WHERE status = 'new') +
        (SELECT COUNT(*) FROM cert_records WHERE status = 'submitted') AS unhandled
    `);

    return res.json({
      success: true,
      items: rows.map((r) => ({
        type: r.type,
        id: r.id,
        label: r.label || `#${r.id}`,
        status: r.status,
        createdAt: r.created_at,
      })),
      unhandled: Number(counts[0].unhandled) || 0,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { recentActivity };
