const { verifySession } = require('../utils/authToken');

const bearerToken = (req) => {
  const header = req.headers.authorization;
  return header && header.startsWith('Bearer ') ? header.slice(7) : null;
};

// Requires a valid login. Also refuses deactivated accounts and passes issued
// before the latest password change.
const requireAuth = async (req, res, next) => {
  const token = bearerToken(req);

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authorization token is required',
    });
  }

  try {
    const session = await verifySession(token);
    if (!session) {
      return res.status(401).json({
        success: false,
        message: 'Your session has ended. Please sign in again.',
      });
    }
    req.user = session;
    return next();
  } catch (error) {
    return next(error);
  }
};

// Attaches req.user if a valid login is present, but never rejects when
// it is missing/invalid. Used on public submission routes so a logged-in user's
// submission can be linked to their account, while guests still go through.
const optionalAuth = async (req, _res, next) => {
  const token = bearerToken(req);
  if (token) {
    try {
      const session = await verifySession(token);
      if (session) req.user = session;
    } catch {
      // treat as anonymous
    }
  }
  return next();
};

module.exports = {
  requireAuth,
  optionalAuth,
};
