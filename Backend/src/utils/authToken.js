// Login passes (JWTs) and the checks made on every signed-in request.
//
// Each pass carries a short "password stamp" made from the stored password
// hash. Changing a password changes the stamp, so every older pass stops
// working. Deactivated accounts are refused on every request.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const { prisma } = require('../lib/prisma');

const passwordStamp = (passwordHash) =>
  crypto.createHash('sha256').update(String(passwordHash || '')).digest('hex').slice(0, 16);

const signToken = (user, passwordHash) =>
  jwt.sign(
    { sub: user.id, email: user.email, role: user.role, pv: passwordStamp(passwordHash) },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// Returns the signed-in user's details, or null when the pass is invalid,
// expired, from before the latest password change, or the account is
// deactivated. Database errors are thrown (they are not the user's fault).
async function verifySession(token) {
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
  // Only login passes count (file-download links use the same secret).
  if (!payload || payload.purpose || !payload.sub || !payload.pv) return null;

  const user = await prisma.user.findUnique({
    where: { id: Number(payload.sub) },
    select: { id: true, email: true, role: true, isActive: true, passwordHash: true },
  });
  if (!user || user.isActive === false) return null;
  if (payload.pv !== passwordStamp(user.passwordHash)) return null;

  return { ...payload, sub: user.id, email: user.email, role: user.role };
}

module.exports = { signToken, verifySession, passwordStamp };
