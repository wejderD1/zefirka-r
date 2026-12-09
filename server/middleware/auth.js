const { verifyAdminToken } = require("../config/authConfig");

// Simple in-memory brute-force protection for login attempts
const loginAttempts = new Map();
const MAX_ATTEMPTS = 8;
const WINDOW_MS = 15 * 60 * 1000;

function loginRateLimiter(req, res, next) {
  const ip = req.ip || req.connection.remoteAddress || "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(ip);

  if (entry && now - entry.firstAttemptAt < WINDOW_MS) {
    if (entry.count >= MAX_ATTEMPTS) {
      const retryMinutes = Math.ceil(
        (WINDOW_MS - (now - entry.firstAttemptAt)) / 60000
      );
      return res.status(429).json({
        message: `Zbyt wiele nieudanych prób logowania. Spróbuj ponownie za ${retryMinutes} min.`,
      });
    }
  } else if (entry) {
    loginAttempts.delete(ip);
  }

  res.locals.recordFailedLogin = () => {
    const current = loginAttempts.get(ip);
    if (!current || now - current.firstAttemptAt >= WINDOW_MS) {
      loginAttempts.set(ip, { count: 1, firstAttemptAt: now });
    } else {
      current.count += 1;
    }
  };

  res.locals.clearLoginAttempts = () => {
    loginAttempts.delete(ip);
  };

  next();
}

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Brak autoryzacji. Zaloguj się do panelu administratora.",
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = verifyAdminToken(token);
    if (!decoded || decoded.role !== "admin") {
      return res.status(403).json({ message: "Brak uprawnień administratora." });
    }
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      message: "Sesja wygasła lub token jest nieprawidłowy. Zaloguj się ponownie.",
    });
  }
}

module.exports = {
  requireAdmin,
  loginRateLimiter,
};
