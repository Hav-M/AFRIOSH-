const path = require('path');

const { pool } = require('../config/db');
const { generateReferenceCode } = require('../utils/referenceCode');
const { notifyEnrollmentStatusChange } = require('../services/notifications');

const ENROLLMENT_SELECT = `
  e.id,
  e.reference_code AS referenceCode,
  e.session_id AS sessionId,
  e.course_id AS courseId,
  e.first_name AS firstName,
  e.last_name AS lastName,
  e.email,
  e.phone,
  e.organization,
  e.role_title AS roleTitle,
  e.note,
  e.status,
  e.payment_method AS paymentMethod,
  e.tx_ref AS txRef,
  e.proof_file_path AS proofFilePath,
  e.chapa_tx_ref AS chapaTxRef,
  e.assigned_seat AS assignedSeat,
  e.reviewed_by AS reviewedBy,
  e.reviewed_at AS reviewedAt,
  e.admin_notes AS adminNotes,
  e.created_at AS createdAt,
  e.updated_at AS updatedAt,
  c.title AS courseTitle,
  c.slug AS courseSlug,
  c.price_amount AS priceAmount,
  c.price_currency AS priceCurrency,
  s.starts_at AS sessionStartsAt,
  s.ends_at AS sessionEndsAt,
  s.location AS sessionLocation,
  s.max_seats AS maxSeats,
  s.seats_reserved AS seatsReserved
`;

const mapCourseRow = (row) => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  description: row.description,
  imageUrl: row.imageUrl,
  category: row.category,
  duration: row.durationLabel,
  price: row.priceAmount != null ? `${row.priceCurrency || 'ETB'} ${Number(row.priceAmount).toLocaleString()}` : null,
  priceAmount: row.priceAmount != null ? Number(row.priceAmount) : null,
  priceCurrency: row.priceCurrency,
  isActive: Boolean(row.isActive),
  sessions: row.sessions || [],
});

const listPublicCatalog = async (_req, res, next) => {
  try {
    const [courses] = await pool.query(
      `SELECT
        id, slug, title, description, image_url AS imageUrl, category,
        duration_label AS durationLabel, price_amount AS priceAmount,
        price_currency AS priceCurrency, is_active AS isActive
       FROM training_courses
       WHERE is_active = 1
       ORDER BY sort_order ASC, title ASC`
    );

    const [sessions] = await pool.query(
      `SELECT
        s.id, s.course_id AS courseId, s.starts_at AS startsAt, s.ends_at AS endsAt,
        s.location, s.max_seats AS maxSeats, s.seats_reserved AS seatsReserved, s.status
       FROM training_sessions s
       INNER JOIN training_courses c ON c.id = s.course_id
       WHERE c.is_active = 1 AND s.status = 'open' AND s.starts_at > NOW()
       ORDER BY s.starts_at ASC`
    );

    const catalog = courses.map((course) =>
      mapCourseRow({
        ...course,
        sessions: sessions
          .filter((s) => s.courseId === course.id)
          .map((s) => ({
            id: s.id,
            startsAt: s.startsAt,
            endsAt: s.endsAt,
            location: s.location,
            maxSeats: s.maxSeats,
            seatsReserved: s.seatsReserved,
            seatsAvailable: Math.max(0, s.maxSeats - s.seatsReserved),
            status: s.status,
          })),
      })
    );

    return res.json({ success: true, courses: catalog });
  } catch (error) {
    return next(error);
  }
};

const createEnrollment = async (req, res, next) => {
  try {
    const {
      sessionId,
      firstName,
      lastName,
      email,
      phone,
      organization,
      roleTitle,
      note,
      paymentMethod,
      txRef,
    } = req.body;

    if (!sessionId || !firstName || !lastName || !email || !phone || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: 'sessionId, firstName, lastName, email, phone, and paymentMethod are required',
      });
    }

    const method = paymentMethod;
    if (!['bank', 'chapa', 'mobile'].includes(method)) {
      return res.status(400).json({ success: false, message: 'Invalid payment method' });
    }

    if (method !== 'chapa' && (!txRef || String(txRef).trim().length < 4)) {
      return res.status(400).json({
        success: false,
        message: 'Transaction reference is required for bank and mobile payments',
      });
    }

    const [sessionRows] = await pool.query(
      `SELECT s.id, s.course_id AS courseId, s.status, s.max_seats AS maxSeats,
              s.seats_reserved AS seatsReserved, c.title AS courseTitle, c.is_active AS isActive
       FROM training_sessions s
       INNER JOIN training_courses c ON c.id = s.course_id
       WHERE s.id = ? LIMIT 1`,
      [sessionId]
    );

    if (sessionRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const session = sessionRows[0];
    if (!session.isActive) {
      return res.status(400).json({ success: false, message: 'Course is not available' });
    }
    if (session.status !== 'open') {
      return res.status(400).json({ success: false, message: 'Session is not open for enrollment' });
    }
    if (session.seatsReserved >= session.maxSeats) {
      return res.status(400).json({ success: false, message: 'Session is full' });
    }

    const proofFilePath = req.file ? path.join('payment-proofs', req.file.filename) : null;
    let referenceCode = generateReferenceCode();

    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const [result] = await pool.query(
          `INSERT INTO training_enrollments (
            reference_code, session_id, course_id,
            first_name, last_name, email, phone,
            organization, role_title, note,
            status, payment_method, tx_ref, proof_file_path
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
          [
            referenceCode,
            session.id,
            session.courseId,
            firstName.trim(),
            lastName.trim(),
            email.trim().toLowerCase(),
            phone.trim(),
            organization?.trim() || null,
            roleTitle?.trim() || null,
            note?.trim() || null,
            method,
            txRef?.trim() || null,
            proofFilePath,
          ]
        );

        return res.status(201).json({
          success: true,
          message: 'Enrollment submitted successfully',
          enrollment: {
            id: result.insertId,
            referenceCode,
            status: 'pending',
            courseTitle: session.courseTitle,
          },
        });
      } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          referenceCode = generateReferenceCode();
        } else {
          throw err;
        }
      }
    }

    return res.status(500).json({ success: false, message: 'Could not create enrollment' });
  } catch (error) {
    return next(error);
  }
};

const listEnrollments = async (req, res, next) => {
  try {
    const { status, q, paymentMethod, pendingPayment } = req.query;
    const conditions = [];
    const params = [];

    if (status) {
      conditions.push('e.status = ?');
      params.push(status);
    }

    if (paymentMethod) {
      conditions.push('e.payment_method = ?');
      params.push(paymentMethod);
    }

    if (pendingPayment === 'true' || pendingPayment === '1') {
      conditions.push("e.status = 'pending'");
    }

    if (q) {
      conditions.push(
        `(e.reference_code LIKE ? OR e.email LIKE ? OR e.phone LIKE ? OR CONCAT(e.first_name, ' ', e.last_name) LIKE ?)`
      );
      const term = `%${q}%`;
      params.push(term, term, term, term);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT ${ENROLLMENT_SELECT}
       FROM training_enrollments e
       INNER JOIN training_courses c ON c.id = e.course_id
       INNER JOIN training_sessions s ON s.id = e.session_id
       ${where}
       ORDER BY e.created_at DESC
       LIMIT 200`,
      params
    );

    return res.json({ success: true, enrollments: rows });
  } catch (error) {
    return next(error);
  }
};

const getEnrollment = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${ENROLLMENT_SELECT}
       FROM training_enrollments e
       INNER JOIN training_courses c ON c.id = e.course_id
       INNER JOIN training_sessions s ON s.id = e.session_id
       WHERE e.id = ?
       LIMIT 1`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    return res.json({ success: true, enrollment: rows[0] });
  } catch (error) {
    return next(error);
  }
};

const adjustSessionSeats = async (connection, sessionId, delta) => {
  await connection.query(
    `UPDATE training_sessions
     SET seats_reserved = GREATEST(0, seats_reserved + ?),
         status = CASE
           WHEN seats_reserved + ? >= max_seats THEN 'full'
           WHEN status = 'full' AND seats_reserved + ? < max_seats THEN 'open'
           ELSE status
         END
     WHERE id = ?`,
    [delta, delta, delta, sessionId]
  );
};

const updateEnrollment = async (req, res, next) => {
  const connection = await pool.getConnection();

  try {
    const { status, assignedSeat, adminNotes } = req.body;
    const allowedStatuses = ['pending', 'payment_verified', 'approved', 'rejected', 'cancelled'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    await connection.beginTransaction();

    const [rows] = await connection.query(
      'SELECT id, session_id AS sessionId, status FROM training_enrollments WHERE id = ? FOR UPDATE',
      [req.params.id]
    );

    if (rows.length === 0) {
      await connection.rollback();
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    const current = rows[0];
    const nextStatus = status || current.status;

    if (nextStatus === 'approved' && current.status !== 'approved') {
      const [sessionRows] = await connection.query(
        'SELECT max_seats AS maxSeats, seats_reserved AS seatsReserved, status FROM training_sessions WHERE id = ? FOR UPDATE',
        [current.sessionId]
      );
      const session = sessionRows[0];
      if (session.seatsReserved >= session.maxSeats) {
        await connection.rollback();
        return res.status(400).json({ success: false, message: 'Session has no seats left' });
      }
    }

    const updates = [];
    const params = [];

    if (status) {
      updates.push('status = ?');
      params.push(status);
    }
    if (assignedSeat !== undefined) {
      updates.push('assigned_seat = ?');
      params.push(assignedSeat || null);
    }
    if (adminNotes !== undefined) {
      updates.push('admin_notes = ?');
      params.push(adminNotes || null);
    }

    if (status) {
      updates.push('reviewed_by = ?');
      updates.push('reviewed_at = CURRENT_TIMESTAMP');
      params.push(req.user.sub);
    }

    if (updates.length === 0) {
      await connection.rollback();
      return res.status(400).json({ success: false, message: 'No updates provided' });
    }

    params.push(req.params.id);
    await connection.query(`UPDATE training_enrollments SET ${updates.join(', ')} WHERE id = ?`, params);

    if (status === 'approved' && current.status !== 'approved') {
      await adjustSessionSeats(connection, current.sessionId, 1);
    } else if (
      ['rejected', 'cancelled'].includes(status) &&
      current.status === 'approved'
    ) {
      await adjustSessionSeats(connection, current.sessionId, -1);
    }

    await connection.commit();

    const [updatedRows] = await pool.query(
      `SELECT ${ENROLLMENT_SELECT}
       FROM training_enrollments e
       INNER JOIN training_courses c ON c.id = e.course_id
       INNER JOIN training_sessions s ON s.id = e.session_id
       WHERE e.id = ?`,
      [req.params.id]
    );

    const enrollment = updatedRows[0];

    if (status && ['payment_verified', 'approved', 'rejected', 'cancelled'].includes(status)) {
      await pool.query(
        'UPDATE training_enrollments SET notified_at = CURRENT_TIMESTAMP WHERE id = ?',
        [req.params.id]
      );
      await notifyEnrollmentStatusChange(enrollment, status);
    }

    return res.json({
      success: true,
      message: 'Enrollment updated',
      enrollment,
    });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
};

const getDashboardStats = async (_req, res, next) => {
  try {
    const [counts] = await pool.query(
      `SELECT
        COUNT(*) AS totalEnrollments,
        SUM(status = 'pending') AS pendingCount,
        SUM(status = 'payment_verified') AS paymentVerifiedCount,
        SUM(status = 'approved') AS approvedCount,
        SUM(status = 'rejected') AS rejectedCount
       FROM training_enrollments`
    );

    const [sessionRows] = await pool.query(
      `SELECT COUNT(*) AS upcomingSessions
       FROM training_sessions
       WHERE status = 'open' AND starts_at > NOW()`
    );

    const [recent] = await pool.query(
      `SELECT
        e.id,
        e.reference_code AS referenceCode,
        CONCAT(e.first_name, ' ', e.last_name) AS traineeName,
        e.status,
        e.created_at AS createdAt,
        c.title AS courseTitle
       FROM training_enrollments e
       INNER JOIN training_courses c ON c.id = e.course_id
       ORDER BY e.created_at DESC
       LIMIT 8`
    );

    return res.json({
      success: true,
      stats: {
        totalEnrollments: Number(counts[0].totalEnrollments) || 0,
        pendingCount: Number(counts[0].pendingCount) || 0,
        paymentVerifiedCount: Number(counts[0].paymentVerifiedCount) || 0,
        approvedCount: Number(counts[0].approvedCount) || 0,
        rejectedCount: Number(counts[0].rejectedCount) || 0,
        upcomingSessions: Number(sessionRows[0].upcomingSessions) || 0,
      },
      recentEnrollments: recent,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listPublicCatalog,
  createEnrollment,
  listEnrollments,
  getEnrollment,
  updateEnrollment,
  getDashboardStats,
};
