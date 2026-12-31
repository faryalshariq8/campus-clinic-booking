/**
 * Simple in-memory rate limiter for login brute-force protection.
 * Allows up to `maxAttempts` requests per `windowMs` per client IP.
 */
function createLoginRateLimiter({ windowMs = 15 * 60 * 1000, maxAttempts = 15 } = {}) {
  const attempts = new Map();

  return (req, res, next) => {
    const key = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const now = Date.now();
    const record = attempts.get(key);

    if (!record || now > record.resetAt) {
      attempts.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= maxAttempts) {
      return res.status(429).json({
        message: 'Too many login attempts. Please wait a few minutes before trying again.',
      });
    }

    record.count += 1;
    return next();
  };
}

module.exports = { createLoginRateLimiter };
