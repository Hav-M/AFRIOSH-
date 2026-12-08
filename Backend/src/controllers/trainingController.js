const path = require('path');

const { prisma } = require('../config/db');
const { generateReferenceCode } = require('../utils/referenceCode');
const { notifyEnrollmentStatusChange, sendEnrollmentReceivedEmail } = require('../services/notifications');
const { signFileToken } = require('../utils/fileTokens');

const toInt = (value) => Number(value);

const DELIVERY_MODES = ['classroom', 'elearning', 'webinar'];
const hasLearnerAccess = (status) => status === 'approved' || status === 'payment_verified';

const enrollmentInclude = {
  course: true,
  session: true,
  selectedPaymentMethod: true,
};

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

const mapEnrollment = (e) => ({
  id: e.id,
  referenceCode: e.referenceCode,
  sessionId: e.sessionId,
  courseId: e.courseId,
  firstName: e.firstName,
  middleName: e.middleName ?? null,
  lastName: e.lastName,
  email: e.email,
  phone: e.phone,
  organization: e.organization,
  roleTitle: e.roleTitle,
  note: e.note,
  status: e.status,
  deliveryMode: e.deliveryMode ?? 'classroom',
  userId: e.userId ?? null,
  paymentMethod: e.paymentMethod,
  paymentMethodId: e.paymentMethodId,
  paymentMethodName: e.selectedPaymentMethod?.name ?? null,
  txRef: e.txRef,
  proofFilePath: e.proofFilePath,
  chapaTxRef: e.chapaTxRef,
  reviewedBy: e.reviewedById,
  reviewedAt: e.reviewedAt,
  adminNotes: e.adminNotes,
  createdAt: e.createdAt,
  updatedAt: e.updatedAt,
  courseTitle: e.course?.title ?? null,
  courseSlug: e.course?.slug ?? null,
  priceAmount: e.course?.priceAmount != null ? Number(e.course.priceAmount) : null,
  priceCurrency: e.course?.priceCurrency ?? null,
  sessionStartsAt: e.session?.startsAt ?? null,
  sessionEndsAt: e.session?.endsAt ?? null,
  sessionLocation: e.session?.location ?? null,
});

const mapLearnerEnrollment = (e) => ({
  ...mapEnrollment(e),
  hasAccess: hasLearnerAccess(e.status),
  courseImageUrl: e.course?.imageUrl ?? null,
});

const fetchEnrollmentById = async (id) => {
  const enrollment = await prisma.trainingEnrollment.findUnique({
    where: { id: Number(id) },
    include: enrollmentInclude,
  });
  return enrollment ? mapEnrollment(enrollment) : null;
};

const listPublicCatalog = async (_req, res, next) => {
  try {
    const courses = await prisma.trainingCourse.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { title: 'asc' }],
    });

    const sessions = await prisma.trainingSession.findMany({
      where: {
        course: { isActive: true },
        status: 'open',
        startsAt: { gt: new Date() },
      },
      orderBy: { startsAt: 'asc' },
    });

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
  const {
    sessionId,
    firstName,
    middleName,
    lastName,
    email,
    phone,
    organization,
    roleTitle,
    note,
    paymentMethodId,
    txRef,
    deliveryMode: rawDeliveryMode,
  } = req.body;

  const deliveryMode = DELIVERY_MODES.includes(rawDeliveryMode) ? rawDeliveryMode : 'classroom';

  if ((deliveryMode === 'elearning' || deliveryMode === 'webinar') && !req.user?.sub) {
    return res.status(401).json({
      success: false,
      message: 'Sign in required for e-learning and webinar enrollments',
    });
  }

  const userId = req.user?.sub ? Number(req.user.sub) : null;

  if (!sessionId || !firstName || !middleName || !lastName || !email || !phone || !paymentMethodId) {
    return res.status(400).json({
      success: false,
      message: 'sessionId, firstName, middleName, lastName, email, phone, and paymentMethodId are required',
    });
  }

  const methodId = Number(paymentMethodId);
  if (!Number.isInteger(methodId) || methodId <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid payment method' });
  }

  const paymentMethodRecord = await prisma.paymentMethod.findUnique({
    where: { id: methodId },
  });

  if (!paymentMethodRecord) {
    return res.status(404).json({ success: false, message: 'Payment method not found' });
  }
  if (!paymentMethodRecord.isActive) {
    return res.status(400).json({ success: false, message: 'Payment method is not available' });
  }

  const method = paymentMethodRecord.type;

  // Online payment (Chapa) is not built yet: never accept a booking without payment.
  if (method === 'chapa') {
    return res.status(400).json({ success: false, message: 'Online payment is not available yet.' });
  }

  if (method !== 'chapa' && (!txRef || String(txRef).trim().length < 4)) {
    return res.status(400).json({
      success: false,
      message: 'Transaction reference is required for bank and mobile payments',
    });
  }

  const proofFilePath = req.file ? path.join('payment-proofs', req.file.filename) : null;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const locked = await tx.$queryRaw`
        SELECT s.id, s.course_id AS courseId, s.status,
               c.title AS courseTitle, c.is_active AS isActive
        FROM training_sessions s
        INNER JOIN training_courses c ON c.id = s.course_id
        WHERE s.id = ${Number(sessionId)}
        FOR UPDATE
      `;

      if (locked.length === 0) {
        return { error: { status: 404, message: 'Session not found' } };
      }

      const session = locked[0];
      const sessionIdNum = toInt(session.id);
      const courseIdNum = toInt(session.courseId);
      if (!session.isActive) {
        return { error: { status: 400, message: 'Course is not available' } };
      }
      if (session.status !== 'open') {
        return { error: { status: 400, message: 'Session is not open for enrollment' } };
      }

      let referenceCode = generateReferenceCode();
      let enrollment = null;

      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          enrollment = await tx.trainingEnrollment.create({
            data: {
              referenceCode,
              sessionId: sessionIdNum,
              courseId: courseIdNum,
              firstName: firstName.trim(),
              middleName: middleName?.trim() || null,
              lastName: lastName.trim(),
              email: email.trim().toLowerCase(),
              phone: phone.trim(),
              organization: organization?.trim() || null,
              roleTitle: roleTitle?.trim() || null,
              note: note?.trim() || null,
              status: 'pending',
              deliveryMode,
              userId,
              paymentMethod: method,
              paymentMethodId: methodId,
              txRef: txRef?.trim() || null,
              proofFilePath,
            },
          });
          break;
        } catch (err) {
          if (err.code === 'P2002') {
            referenceCode = generateReferenceCode();
          } else {
            throw err;
          }
        }
      }

      if (!enrollment) {
        return { error: { status: 500, message: 'Could not create enrollment' } };
      }

      return {
        enrollment,
        referenceCode,
        courseTitle: session.courseTitle,
      };
    });

    if (result.error) {
      return res.status(result.error.status).json({ success: false, message: result.error.message });
    }

    try {
      await sendEnrollmentReceivedEmail({
        firstName: firstName.trim(),
        email: email.trim().toLowerCase(),
        referenceCode: result.referenceCode,
        courseTitle: result.courseTitle,
      });
    } catch (emailErr) {
      console.error('[email] enrollment received notification failed:', emailErr);
    }

    return res.status(201).json({
      success: true,
      message: 'Enrollment submitted successfully',
      enrollment: {
        id: result.enrollment.id,
        referenceCode: result.referenceCode,
        status: 'pending',
        courseTitle: result.courseTitle,
      },
    });
  } catch (error) {
    return next(error);
  }
};

const listEnrollments = async (req, res, next) => {
  try {
    const { status, q, paymentMethod, pendingPayment } = req.query;
    const where = {};

    if (status) {
      where.status = status;
    }

    if (paymentMethod) {
      where.paymentMethod = paymentMethod;
    }

    if (pendingPayment === 'true' || pendingPayment === '1') {
      where.status = 'pending';
    }

    if (q) {
      where.OR = [
        { referenceCode: { contains: q } },
        { email: { contains: q } },
        { phone: { contains: q } },
        { firstName: { contains: q } },
        { lastName: { contains: q } },
      ];
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(req.query.pageSize, 10) || 25));
    const skip = (page - 1) * pageSize;

    const [total, rows] = await Promise.all([
      prisma.trainingEnrollment.count({ where }),
      prisma.trainingEnrollment.findMany({
        where,
        include: enrollmentInclude,
        orderBy: { createdAt: 'desc' },
        skip,
        take: pageSize,
      }),
    ]);

    return res.json({
      success: true,
      enrollments: rows.map(mapEnrollment),
      total,
      page,
      pageSize,
    });
  } catch (error) {
    return next(error);
  }
};

const getEnrollment = async (req, res, next) => {
  try {
    const enrollment = await fetchEnrollmentById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    return res.json({ success: true, enrollment });
  } catch (error) {
    return next(error);
  }
};

const updateEnrollment = async (req, res, next) => {
  try {
    let { status, adminNotes } = req.body;
    const allowedStatuses = ['pending', 'payment_verified', 'approved', 'rejected', 'cancelled'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    // Payment verification = enrollment approval (single admin step).
    if (status === 'payment_verified') {
      status = 'approved';
    }

    const updateData = {};
    if (status) {
      updateData.status = status;
      updateData.reviewedById = req.user.sub;
      updateData.reviewedAt = new Date();
    }
    if (adminNotes !== undefined) {
      updateData.adminNotes = adminNotes || null;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'No updates provided' });
    }

    const enrollmentId = Number(req.params.id);

    const existing = await prisma.trainingEnrollment.findUnique({
      where: { id: enrollmentId },
      select: { id: true },
    });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    await prisma.trainingEnrollment.update({
      where: { id: enrollmentId },
      data: updateData,
    });

    const enrollment = await fetchEnrollmentById(enrollmentId);

    if (status && ['approved', 'rejected', 'cancelled'].includes(status)) {
      try {
        console.log(`[email] Triggering ${status} notification for ${enrollment.email} (ref ${enrollment.referenceCode})`);
        await prisma.trainingEnrollment.update({
          where: { id: enrollmentId },
          data: { notifiedAt: new Date() },
        });
        await notifyEnrollmentStatusChange(enrollment, status);
      } catch (notifyError) {
        console.error('[notify] enrollment status change failed:', notifyError);
      }
    }

    return res.json({
      success: true,
      message: 'Enrollment updated',
      enrollment,
    });
  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({ success: false, message: error.message });
    }
    if (error.statusCode === 400) {
      return res.status(400).json({ success: false, message: error.message });
    }
    return next(error);
  }
};

const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalEnrollments,
      pendingCount,
      paymentVerifiedCount,
      approvedCount,
      rejectedCount,
      upcomingSessions,
      recentRows,
    ] = await Promise.all([
      prisma.trainingEnrollment.count(),
      prisma.trainingEnrollment.count({ where: { status: 'pending' } }),
      prisma.trainingEnrollment.count({ where: { status: 'payment_verified' } }),
      prisma.trainingEnrollment.count({ where: { status: 'approved' } }),
      prisma.trainingEnrollment.count({ where: { status: 'rejected' } }),
      prisma.trainingSession.count({ where: { status: 'open', startsAt: { gt: new Date() } } }),
      prisma.trainingEnrollment.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          referenceCode: true,
          firstName: true,
          lastName: true,
          status: true,
          createdAt: true,
          course: { select: { title: true } },
        },
      }),
    ]);

    const recentEnrollments = recentRows.map((e) => ({
      id: e.id,
      referenceCode: e.referenceCode,
      traineeName: `${e.firstName} ${e.lastName}`,
      status: e.status,
      createdAt: e.createdAt,
      courseTitle: e.course.title,
    }));

    return res.json({
      success: true,
      stats: {
        totalEnrollments,
        pendingCount,
        paymentVerifiedCount,
        approvedCount,
        rejectedCount,
        upcomingSessions,
      },
      recentEnrollments,
    });
  } catch (error) {
    return next(error);
  }
};

// Mints a short-lived signed download URL for an enrollment's payment proof.
// Admin-gated at the route level; the returned token authorizes only that file.
const listMyEnrollments = async (req, res, next) => {
  try {
    const userId = Number(req.user?.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({ success: false, message: 'Invalid session' });
    }

    const rows = await prisma.trainingEnrollment.findMany({
      where: { userId },
      include: enrollmentInclude,
      orderBy: { createdAt: 'desc' },
    });

    return res.json({
      success: true,
      enrollments: rows.map(mapLearnerEnrollment),
    });
  } catch (error) {
    return next(error);
  }
};

const getMyEnrollment = async (req, res, next) => {
  try {
    const userId = Number(req.user?.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({ success: false, message: 'Invalid session' });
    }
    const id = Number(req.params.id);

    const row = await prisma.trainingEnrollment.findFirst({
      where: { id, userId },
      include: enrollmentInclude,
    });

    if (!row) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }

    return res.json({ success: true, enrollment: mapLearnerEnrollment(row) });
  } catch (error) {
    return next(error);
  }
};

const getEnrollmentProofUrl = async (req, res, next) => {
  try {
    const enrollment = await prisma.trainingEnrollment.findUnique({
      where: { id: Number(req.params.id) },
      select: { proofFilePath: true },
    });

    if (!enrollment) {
      return res.status(404).json({ success: false, message: 'Enrollment not found' });
    }
    if (!enrollment.proofFilePath) {
      return res.status(404).json({ success: false, message: 'No proof file for this enrollment' });
    }

    return res.json({ success: true, token: signFileToken(enrollment.proofFilePath) });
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
  getEnrollmentProofUrl,
  listMyEnrollments,
  getMyEnrollment,
};
