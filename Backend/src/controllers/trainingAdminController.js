const { pool } = require('../config/db');

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || `course-${Date.now()}`;

const mapAdminCourse = (row) => ({
  id: row.id,
  slug: row.slug,
  title: row.title,
  description: row.description,
  imageUrl: row.imageUrl,
  category: row.category,
  durationLabel: row.durationLabel,
  priceAmount: row.priceAmount != null ? Number(row.priceAmount) : null,
  priceCurrency: row.priceCurrency || 'ETB',
  isActive: Boolean(row.isActive),
  sortOrder: row.sortOrder,
  sessionCount: Number(row.sessionCount) || 0,
  enrollmentCount: Number(row.enrollmentCount) || 0,
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

const mapSession = (row) => ({
  id: row.id,
  courseId: row.courseId,
  courseTitle: row.courseTitle,
  startsAt: row.startsAt,
  endsAt: row.endsAt,
  location: row.location,
  maxSeats: row.maxSeats,
  seatsReserved: row.seatsReserved,
  seatsAvailable: Math.max(0, row.maxSeats - row.seatsReserved),
  status: row.status,
  enrollmentCount: Number(row.enrollmentCount) || 0,
});

const listAdminCourses = async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        c.id, c.slug, c.title, c.description, c.image_url AS imageUrl,
        c.category, c.duration_label AS durationLabel,
        c.price_amount AS priceAmount, c.price_currency AS priceCurrency,
        c.is_active AS isActive, c.sort_order AS sortOrder,
        c.created_at AS createdAt, c.updated_at AS updatedAt,
        (SELECT COUNT(*) FROM training_sessions s WHERE s.course_id = c.id) AS sessionCount,
        (SELECT COUNT(*) FROM training_enrollments e WHERE e.course_id = c.id) AS enrollmentCount
       FROM training_courses c
       ORDER BY c.sort_order ASC, c.title ASC`
    );
    return res.json({ success: true, courses: rows.map(mapAdminCourse) });
  } catch (error) {
    return next(error);
  }
};

const getAdminCourse = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        c.id, c.slug, c.title, c.description, c.image_url AS imageUrl,
        c.category, c.duration_label AS durationLabel,
        c.price_amount AS priceAmount, c.price_currency AS priceCurrency,
        c.is_active AS isActive, c.sort_order AS sortOrder,
        c.created_at AS createdAt, c.updated_at AS updatedAt,
        0 AS sessionCount, 0 AS enrollmentCount
       FROM training_courses c WHERE c.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    const course = mapAdminCourse(rows[0]);
    const [sessions] = await pool.query(
      `SELECT
        s.id, s.course_id AS courseId, s.starts_at AS startsAt, s.ends_at AS endsAt,
        s.location, s.max_seats AS maxSeats, s.seats_reserved AS seatsReserved, s.status,
        (SELECT COUNT(*) FROM training_enrollments e WHERE e.session_id = s.id) AS enrollmentCount
       FROM training_sessions s WHERE s.course_id = ? ORDER BY s.starts_at DESC`,
      [req.params.id]
    );
    course.sessions = sessions.map(mapSession);
    return res.json({ success: true, course });
  } catch (error) {
    return next(error);
  }
};

const createCourse = async (req, res, next) => {
  try {
    const {
      slug,
      title,
      description,
      imageUrl,
      category,
      durationLabel,
      priceAmount,
      priceCurrency,
      isActive,
      sortOrder,
    } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({ success: false, message: 'title is required' });
    }

    const courseSlug = slug?.trim() || slugify(title);
    const [result] = await pool.query(
      `INSERT INTO training_courses
        (slug, title, description, image_url, category, duration_label, price_amount, price_currency, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        courseSlug,
        title.trim(),
        description?.trim() || null,
        imageUrl?.trim() || null,
        category?.trim() || null,
        durationLabel?.trim() || null,
        priceAmount != null && priceAmount !== '' ? Number(priceAmount) : null,
        priceCurrency?.trim() || 'ETB',
        isActive === false ? 0 : 1,
        sortOrder != null ? Number(sortOrder) : 0,
      ]
    );

    req.params = { id: String(result.insertId) };
    return getAdminCourse(req, res, next);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Slug already exists' });
    }
    return next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const fields = [];
    const params = [];
    const allowed = {
      slug: 'slug',
      title: 'title',
      description: 'description',
      imageUrl: 'image_url',
      category: 'category',
      durationLabel: 'duration_label',
      priceAmount: 'price_amount',
      priceCurrency: 'price_currency',
      isActive: 'is_active',
      sortOrder: 'sort_order',
    };

    for (const [key, column] of Object.entries(allowed)) {
      if (req.body[key] !== undefined) {
        fields.push(`${column} = ?`);
        let val = req.body[key];
        if (key === 'isActive') val = val ? 1 : 0;
        if (key === 'priceAmount') val = val === '' || val == null ? null : Number(val);
        if (key === 'sortOrder') val = Number(val);
        if (typeof val === 'string') val = val.trim();
        params.push(val);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    params.push(req.params.id);
    const [result] = await pool.query(
      `UPDATE training_courses SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    return getAdminCourse(req, res, next);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, message: 'Slug already exists' });
    }
    return next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const [enrollments] = await pool.query(
      'SELECT COUNT(*) AS n FROM training_enrollments WHERE course_id = ?',
      [req.params.id]
    );

    if (enrollments[0].n > 0) {
      await pool.query('UPDATE training_courses SET is_active = 0 WHERE id = ?', [req.params.id]);
      return res.json({
        success: true,
        message: 'Course deactivated (has enrollments)',
        deactivated: true,
      });
    }

    await pool.query('DELETE FROM training_sessions WHERE course_id = ?', [req.params.id]);
    const [result] = await pool.query('DELETE FROM training_courses WHERE id = ?', [req.params.id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    return res.json({ success: true, message: 'Course deleted' });
  } catch (error) {
    return next(error);
  }
};

const listAdminSessions = async (req, res, next) => {
  try {
    const { courseId, status } = req.query;
    const conditions = [];
    const params = [];

    if (courseId) {
      conditions.push('s.course_id = ?');
      params.push(courseId);
    }
    if (status) {
      conditions.push('s.status = ?');
      params.push(status);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
    const offset = (page - 1) * pageSize;

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM training_sessions s ${where}`,
      params
    );
    const total = Number(countRows[0].total) || 0;

    const [rows] = await pool.query(
      `SELECT
        s.id, s.course_id AS courseId, c.title AS courseTitle,
        s.starts_at AS startsAt, s.ends_at AS endsAt, s.location,
        s.max_seats AS maxSeats, s.seats_reserved AS seatsReserved, s.status,
        (SELECT COUNT(*) FROM training_enrollments e WHERE e.session_id = s.id) AS enrollmentCount
       FROM training_sessions s
       INNER JOIN training_courses c ON c.id = s.course_id
       ${where}
       ORDER BY s.starts_at DESC
       LIMIT ${pageSize} OFFSET ${offset}`,
      params
    );

    return res.json({ success: true, sessions: rows.map(mapSession), total, page, pageSize });
  } catch (error) {
    return next(error);
  }
};

const createSession = async (req, res, next) => {
  try {
    const courseId = req.params.courseId || req.body.courseId;
    const { startsAt, endsAt, location, maxSeats, status } = req.body;

    if (!courseId || !startsAt) {
      return res.status(400).json({ success: false, message: 'courseId and startsAt are required' });
    }

    const [courseRows] = await pool.query('SELECT id FROM training_courses WHERE id = ?', [courseId]);
    if (courseRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const [result] = await pool.query(
      `INSERT INTO training_sessions (course_id, starts_at, ends_at, location, max_seats, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        courseId,
        startsAt,
        endsAt || null,
        location?.trim() || null,
        maxSeats != null ? Number(maxSeats) : 20,
        status || 'open',
      ]
    );

    const [rows] = await pool.query(
      `SELECT s.id, s.course_id AS courseId, c.title AS courseTitle,
              s.starts_at AS startsAt, s.ends_at AS endsAt, s.location,
              s.max_seats AS maxSeats, s.seats_reserved AS seatsReserved, s.status, 0 AS enrollmentCount
       FROM training_sessions s
       INNER JOIN training_courses c ON c.id = s.course_id
       WHERE s.id = ?`,
      [result.insertId]
    );

    return res.status(201).json({ success: true, session: mapSession(rows[0]) });
  } catch (error) {
    return next(error);
  }
};

const updateSession = async (req, res, next) => {
  try {
    const allowed = {
      startsAt: 'starts_at',
      endsAt: 'ends_at',
      location: 'location',
      maxSeats: 'max_seats',
      status: 'status',
    };
    const fields = [];
    const params = [];

    for (const [key, column] of Object.entries(allowed)) {
      if (req.body[key] !== undefined) {
        fields.push(`${column} = ?`);
        params.push(req.body[key]);
      }
    }

    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    params.push(req.params.id);
    const [result] = await pool.query(
      `UPDATE training_sessions SET ${fields.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    const [rows] = await pool.query(
      `SELECT s.id, s.course_id AS courseId, c.title AS courseTitle,
              s.starts_at AS startsAt, s.ends_at AS endsAt, s.location,
              s.max_seats AS maxSeats, s.seats_reserved AS seatsReserved, s.status,
              (SELECT COUNT(*) FROM training_enrollments e WHERE e.session_id = s.id) AS enrollmentCount
       FROM training_sessions s
       INNER JOIN training_courses c ON c.id = s.course_id
       WHERE s.id = ?`,
      [req.params.id]
    );

    return res.json({ success: true, session: mapSession(rows[0]) });
  } catch (error) {
    return next(error);
  }
};

const deleteSession = async (req, res, next) => {
  try {
    const [enrollments] = await pool.query(
      'SELECT COUNT(*) AS n FROM training_enrollments WHERE session_id = ?',
      [req.params.id]
    );

    if (enrollments[0].n > 0) {
      await pool.query("UPDATE training_sessions SET status = 'cancelled' WHERE id = ?", [req.params.id]);
      return res.json({
        success: true,
        message: 'Session cancelled (has enrollments)',
        cancelled: true,
      });
    }

    const [result] = await pool.query('DELETE FROM training_sessions WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    return res.json({ success: true, message: 'Session deleted' });
  } catch (error) {
    return next(error);
  }
};

const getPaymentStats = async (_req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
        SUM(status = 'pending') AS pendingVerification,
        SUM(status = 'payment_verified') AS awaitingApproval,
        SUM(status = 'approved') AS approvedPayments,
        SUM(payment_method = 'bank') AS bankCount,
        SUM(payment_method = 'mobile') AS mobileCount,
        SUM(payment_method = 'chapa') AS chapaCount,
        SUM(proof_file_path IS NOT NULL) AS withProof
       FROM training_enrollments`
    );

    const [recentPending] = await pool.query(
      `SELECT COUNT(*) AS n FROM training_enrollments
       WHERE status = 'pending' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`
    );

    return res.json({
      success: true,
      stats: {
        pendingVerification: Number(rows[0].pendingVerification) || 0,
        awaitingApproval: Number(rows[0].awaitingApproval) || 0,
        approvedPayments: Number(rows[0].approvedPayments) || 0,
        bankCount: Number(rows[0].bankCount) || 0,
        mobileCount: Number(rows[0].mobileCount) || 0,
        chapaCount: Number(rows[0].chapaCount) || 0,
        withProof: Number(rows[0].withProof) || 0,
        pendingThisWeek: Number(recentPending[0].n) || 0,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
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
};
