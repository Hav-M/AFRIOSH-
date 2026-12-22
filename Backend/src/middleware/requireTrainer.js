const { prisma } = require('../lib/prisma');

// Allows only trainer accounts an admin has approved. Checked against the
// database on every request, so approving, rejecting or deactivating takes
// effect immediately. Use after requireAuth.
const requireTrainer = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { role: true, trainerStatus: true },
    });

    if (!user || user.role !== 'trainer') {
      return res.status(403).json({ success: false, message: 'Trainer access required' });
    }
    if (user.trainerStatus !== 'approved') {
      return res.status(403).json({
        success: false,
        trainerStatus: user.trainerStatus,
        message:
          user.trainerStatus === 'rejected'
            ? 'Your trainer application was not approved.'
            : 'Your trainer account is waiting for admin approval.',
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = { requireTrainer };
