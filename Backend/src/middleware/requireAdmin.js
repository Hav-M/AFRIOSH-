const { prisma } = require('../config/db');

const requireAdmin = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.sub },
      select: { role: true },
    });

    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  requireAdmin,
};
