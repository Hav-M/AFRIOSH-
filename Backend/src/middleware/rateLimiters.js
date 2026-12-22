const rateLimit = require('express-rate-limit');

const jsonLimitMessage = (message) => (req, res) =>
  res.status(429).json({ success: false, message });

// Broad limiter for the whole API — guards against scraping/DoS.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitMessage('Too many requests. Please try again later.'),
});

// Strict limiter for authentication endpoints — guards against brute force.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // only failed attempts count toward the limit
  handler: jsonLimitMessage('Too many login attempts. Please try again in a few minutes.'),
});

// "Forgot password" always looks successful, so count every request —
// stops someone flooding a person's inbox with reset emails.
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitMessage('Too many password reset requests. Please try again later.'),
});

// New accounts: count every request — stops mass account creation.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitMessage('Too many sign-ups from this network. Please try again later.'),
});

// Moderate limiter for public form submissions — guards against spam.
const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitMessage('Too many submissions. Please try again later.'),
});

// Public certificate verification: generous for real people checking a
// certificate, but stops anyone trying codes in bulk.
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonLimitMessage('Too many checks from this network. Please wait a few minutes and try again.'),
});

module.exports = {
  apiLimiter,
  authLimiter,
  forgotPasswordLimiter,
  registerLimiter,
  formLimiter,
  verifyLimiter,
};
