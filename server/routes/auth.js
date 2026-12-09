const Router = require("express");
const {
  verifyCredentials,
  updateAdminCredentials,
  signAdminToken,
} = require("../config/authConfig");
const { requireAdmin, loginRateLimiter } = require("../middleware/auth");

const router = new Router();

// POST /api/auth/login
router.post("/login", loginRateLimiter, async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Podaj login oraz hasło administratora." });
    }

    const adminUser = await verifyCredentials(username, password);
    if (!adminUser) {
      res.locals.recordFailedLogin();
      return res
        .status(401)
        .json({ message: "Nieprawidłowy login lub hasło." });
    }

    res.locals.clearLoginAttempts();
    const token = signAdminToken(adminUser);

    return res.status(200).json({
      token,
      user: adminUser,
      message: "Zalogowano pomyślnie.",
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Błąd serwera podczas logowania." });
  }
});

// GET /api/auth/me
router.get("/me", requireAdmin, (req, res) => {
  return res.status(200).json({
    authenticated: true,
    user: { username: req.admin.username, role: req.admin.role },
  });
});

// POST /api/auth/change-password
router.post("/change-password", requireAdmin, async (req, res) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body || {};
    const updatedUser = await updateAdminCredentials({
      currentPassword,
      newUsername,
      newPassword,
    });
    const token = signAdminToken(updatedUser);

    return res.status(200).json({
      token,
      user: updatedUser,
      message: "Dane logowania zostały zaktualizowane.",
    });
  } catch (err) {
    return res
      .status(err.statusCode || 500)
      .json({ message: err.message || "Nie udało się zmienić danych logowania." });
  }
});

module.exports = router;
