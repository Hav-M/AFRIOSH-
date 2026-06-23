const { prisma } = require('../config/db');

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
  sessionCount: row._count?.sessions ?? (Number(row.sessionCount) || 0),
  enrollmentCount: row._count?.enrollments ?? (Number(row.enrollmentCount) || 0),
  createdAt: row.createdAt,
  updatedAt: row.updatedAt,
});

const mapSession = (row) => ({
  id: row.id,
  courseId: row.courseId,
  courseTitle: row.course?.title ?? row.courseTitle,
  startsAt: row.startsAt,
  endsAt: row.endsAt,
  location: row.location,
  maxSeats: row.maxSeats,
  seatsReserved: row.seatsReserved,
  seatsAvailable: Math.max(0, row.maxSeats - row.seatsReserved),
  status: row.status,
  enrollmentCount: row._count?.enrollments ?? (Number(row.enrollmentCount) || 0),
});

const listAdminCourses = async (_req, res, next) => {
  try {
    const courses = await prisma.trainingCourse.findMany({
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
      include: {
        _count: { select: { sessions: true, enrollments: true } },
      },
    });
    return res.json({ success: true, courses: courses.map(mapAdminCourse) });
  } catch (error) {
    return next(error);
  }
};

const getAdminCourse = async (req, res, next) => {
  try {
    const course = await prisma.trainingCourse.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const mapped = mapAdminCourse(course);
    const sessions = await prisma.trainingSession.findMany({
      where: { courseId: Number(req.params.id) },
      orderBy: { startsAt: 'desc' },
      include: {
        course: { select: { title: true } },
        _count: { select: { enrollments: true } },
      },
    });
    mapped.sessions = sessions.map(mapSession);
    return res.json({ success: true, course: mapped });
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
    const created = await prisma.trainingCourse.create({
      data: {
        slug: courseSlug,
        title: title.trim(),
        description: description?.trim() || null,
        imageUrl: imageUrl?.trim() || null,
        category: category?.trim() || null,
        durationLabel: durationLabel?.trim() || null,
        priceAmount: priceAmount != null && priceAmount !== '' ? Number(priceAmount) : null,
        priceCurrency: priceCurrency?.trim() || 'ETB',
        isActive: isActive !== false,
        sortOrder: sortOrder != null ? Number(sortOrder) : 0,
      },
    });

    req.params = { id: String(created.id) };
    return getAdminCourse(req, res, next);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'Slug already exists' });
    }
    return next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const data = {};

    if (req.body.slug !== undefined) data.slug = String(req.body.slug).trim();
    if (req.body.title !== undefined) data.title = String(req.body.title).trim();
    if (req.body.description !== undefined) data.description = req.body.description?.trim() || null;
    if (req.body.imageUrl !== undefined) data.imageUrl = req.body.imageUrl?.trim() || null;
    if (req.body.category !== undefined) data.category = req.body.category?.trim() || null;
    if (req.body.durationLabel !== undefined) data.durationLabel = req.body.durationLabel?.trim() || null;
    if (req.body.priceAmount !== undefined) {
      data.priceAmount = req.body.priceAmount === '' || req.body.priceAmount == null
        ? null
        : Number(req.body.priceAmount);
    }
    if (req.body.priceCurrency !== undefined) data.priceCurrency = String(req.body.priceCurrency).trim();
    if (req.body.isActive !== undefined) data.isActive = Boolean(req.body.isActive);
    if (req.body.sortOrder !== undefined) data.sortOrder = Number(req.body.sortOrder);

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    try {
      await prisma.trainingCourse.update({
        where: { id: Number(req.params.id) },
        data,
      });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ success: false, message: 'Course not found' });
      }
      throw error;
    }

    return getAdminCourse(req, res, next);
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'Slug already exists' });
    }
    return next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const courseId = Number(req.params.id);
    const enrollmentCount = await prisma.trainingEnrollment.count({ where: { courseId } });

    if (enrollmentCount > 0) {
      await prisma.trainingCourse.update({
        where: { id: courseId },
        data: { isActive: false },
      });
      return res.json({
        success: true,
        message: 'Course deactivated (has enrollments)',
        deactivated: true,
      });
    }

    try {
      await prisma.trainingSession.deleteMany({ where: { courseId } });
      await prisma.trainingCourse.delete({ where: { id: courseId } });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ success: false, message: 'Course not found' });
      }
      throw error;
    }

    return res.json({ success: true, message: 'Course deleted' });
  } catch (error) {
    return next(error);
  }
};

const listAdminSessions = async (req, res, next) => {
  try {
    const { courseId, status } = req.query;
    const where = {};

    if (courseId) {
      where.courseId = Number(courseId);
    }
    if (status) {
      where.status = status;
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
    const skip = (page - 1) * pageSize;

    const [total, rows] = await Promise.all([
      prisma.trainingSession.count({ where }),
      prisma.trainingSession.findMany({
        where,
        include: {
          course: { select: { title: true } },
          _count: { select: { enrollments: true } },
        },
        orderBy: { startsAt: 'desc' },
        skip,
        take: pageSize,
      }),
    ]);

    return res.json({ success: true, sessions: rows.map(mapSession), total, page, pageSize });
  } catch (error) {
    return next(error);
  }
};

const createSession = async (req, res, next) => {
  try {
    const courseId = Number(req.params.courseId || req.body.courseId);
    const { startsAt, endsAt, location, maxSeats, status } = req.body;

    if (!courseId || !startsAt) {
      return res.status(400).json({ success: false, message: 'courseId and startsAt are required' });
    }

    const course = await prisma.trainingCourse.findUnique({ where: { id: courseId } });
    if (!course) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const session = await prisma.trainingSession.create({
      data: {
        courseId,
        startsAt: new Date(startsAt),
        endsAt: endsAt ? new Date(endsAt) : null,
        location: location?.trim() || null,
        maxSeats: maxSeats != null ? Number(maxSeats) : 20,
        status: status || 'open',
      },
      include: {
        course: { select: { title: true } },
      },
    });

    return res.status(201).json({
      success: true,
      session: mapSession({ ...session, _count: { enrollments: 0 } }),
    });
  } catch (error) {
    return next(error);
  }
};

const updateSession = async (req, res, next) => {
  try {
    const data = {};

    if (req.body.startsAt !== undefined) data.startsAt = new Date(req.body.startsAt);
    if (req.body.endsAt !== undefined) data.endsAt = req.body.endsAt ? new Date(req.body.endsAt) : null;
    if (req.body.location !== undefined) data.location = req.body.location;
    if (req.body.maxSeats !== undefined) data.maxSeats = Number(req.body.maxSeats);
    if (req.body.status !== undefined) data.status = req.body.status;

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    let session;
    try {
      session = await prisma.trainingSession.update({
        where: { id: Number(req.params.id) },
        data,
        include: {
          course: { select: { title: true } },
          _count: { select: { enrollments: true } },
        },
      });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ success: false, message: 'Session not found' });
      }
      throw error;
    }

    return res.json({ success: true, session: mapSession(session) });
  } catch (error) {
    return next(error);
  }
};

const deleteSession = async (req, res, next) => {
  try {
    const sessionId = Number(req.params.id);
    const enrollmentCount = await prisma.trainingEnrollment.count({ where: { sessionId } });

    if (enrollmentCount > 0) {
      await prisma.trainingSession.update({
        where: { id: sessionId },
        data: { status: 'cancelled' },
      });
      return res.json({
        success: true,
        message: 'Session cancelled (has enrollments)',
        cancelled: true,
      });
    }

    try {
      await prisma.trainingSession.delete({ where: { id: sessionId } });
    } catch (error) {
      if (error.code === 'P2025') {
        return res.status(404).json({ success: false, message: 'Session not found' });
      }
      throw error;
    }

    return res.json({ success: true, message: 'Session deleted' });
  } catch (error) {
    return next(error);
  }
};

const getPaymentStats = async (_req, res, next) => {
  try {
    const finance = await buildFinanceStats();
    return res.json({ success: true, stats: finance.summary });
  } catch (error) {
    return next(error);
  }
};

const PAID_STATUSES = ['approved', 'payment_verified'];

async function buildFinanceStats() {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const paidEnrollments = await prisma.trainingEnrollment.findMany({
    where: { status: { in: PAID_STATUSES } },
    include: {
      course: { select: { priceAmount: true, priceCurrency: true, title: true } },
      selectedPaymentMethod: { select: { name: true, type: true } },
    },
    orderBy: { reviewedAt: 'desc' },
  });

  const allEnrollments = await prisma.trainingEnrollment.findMany({
    where: { createdAt: { gte: sixMonthsAgo } },
    include: { course: { select: { priceAmount: true } } },
  });

  let totalRevenue = 0;
  const byMethod = { bank: { count: 0, revenue: 0 }, mobile: { count: 0, revenue: 0 }, chapa: { count: 0, revenue: 0 } };
  const monthMap = {};

  for (let i = 0; i < 6; i += 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthMap[key] = { month: key, revenue: 0, enrollments: 0 };
  }

  for (const e of paidEnrollments) {
    const amount = e.course?.priceAmount != null ? Number(e.course.priceAmount) : 0;
    totalRevenue += amount;
    const method = e.paymentMethod || 'bank';
    if (byMethod[method]) {
      byMethod[method].count += 1;
      byMethod[method].revenue += amount;
    }
  }

  for (const e of allEnrollments) {
    if (!PAID_STATUSES.includes(e.status)) continue;
    const amount = e.course?.priceAmount != null ? Number(e.course.priceAmount) : 0;
    const reviewed = e.reviewedAt || e.createdAt;
    const key = `${reviewed.getFullYear()}-${String(reviewed.getMonth() + 1).padStart(2, '0')}`;
    if (monthMap[key]) {
      monthMap[key].revenue += amount;
      monthMap[key].enrollments += 1;
    }
  }

  const [
    pendingCount,
    approvedCount,
    cancelledCount,
    pendingThisWeek,
    withProof,
  ] = await Promise.all([
    prisma.trainingEnrollment.count({ where: { status: 'pending' } }),
    prisma.trainingEnrollment.count({ where: { status: { in: PAID_STATUSES } } }),
    prisma.trainingEnrollment.count({ where: { status: { in: ['cancelled', 'rejected'] } } }),
    prisma.trainingEnrollment.count({ where: { status: 'pending', createdAt: { gte: weekAgo } } }),
    prisma.trainingEnrollment.count({ where: { proofFilePath: { not: null } } }),
  ]);

  const recentTransactions = paidEnrollments.slice(0, 12).map((e) => ({
    id: e.id,
    referenceCode: e.referenceCode,
    traineeName: `${e.firstName} ${e.lastName}`,
    courseTitle: e.course?.title ?? null,
    amount: e.course?.priceAmount != null ? Number(e.course.priceAmount) : null,
    currency: e.course?.priceCurrency ?? 'ETB',
    paymentMethod: e.paymentMethod,
    paymentMethodName: e.selectedPaymentMethod?.name ?? null,
    reviewedAt: e.reviewedAt,
    deliveryMode: e.deliveryMode,
  }));

  return {
    summary: {
      totalRevenue,
      pendingCount,
      approvedCount,
      cancelledCount,
      pendingThisWeek,
      withProof,
      bankCount: byMethod.bank.count,
      mobileCount: byMethod.mobile.count,
      chapaCount: byMethod.chapa.count,
      // Legacy keys used by old payments page
      pendingVerification: pendingCount,
      awaitingApproval: 0,
      approvedPayments: approvedCount,
    },
    revenueByMonth: Object.values(monthMap),
    revenueByMethod: Object.entries(byMethod).map(([method, data]) => ({
      method,
      ...data,
    })),
    recentTransactions,
  };
}

const getFinanceStats = async (_req, res, next) => {
  try {
    const finance = await buildFinanceStats();
    return res.json({ success: true, ...finance });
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
  getFinanceStats,
};
