// src/middleware/rateLimiter.js
const rateLimit = new Map();

const rateLimiter = ({ windowMs = 60000, max = 100 } = {}) => {
  return (req, res, next) => {
    const key = req.ip;
    const now = Date.now();

    if (!rateLimit.has(key)) {
      rateLimit.set(key, { count: 1, resetTime: now + windowMs });
      return next();
    }

    const record = rateLimit.get(key);
    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
      return next();
    }

    record.count++;
    if (record.count > max) {
      res.set("Retry-After", Math.ceil((record.resetTime - now) / 1000));
      return res
        .status(429)
        .json({ error: "Too many requests, please try again later" });
    }

    next();
  };
};

// Cleanup stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimit) {
    if (now > record.resetTime) rateLimit.delete(key);
  }
}, 300000);

module.exports = rateLimiter;
