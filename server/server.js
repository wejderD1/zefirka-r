const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config({ path: path.join(__dirname, ".env") });

const authRoute = require("./routes/auth");
const productRoute = require("./routes/products");
const advertisingRoute = require("./routes/advertising");
const userCountRoute = require("./routes/userCount");
const sendEmailRoute = require("./routes/sendEmail");
const { getAdminRecord } = require("./config/authConfig");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

// Static uploaded images (products & announcements)
app.use(
  "/uploads",
  express.static(path.join(__dirname, "public", "uploads"), {
    maxAge: "7d",
  })
);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "zefirka-api" });
});

// Auth routes
app.use("/api/auth", authRoute);

// Mount API routes under both /api and root for full compatibility
app.use("/api", userCountRoute);
app.use("/api", productRoute);
app.use("/api", advertisingRoute);
app.use("/api", sendEmailRoute);

app.use("/", userCountRoute);
app.use("/", productRoute);
app.use("/", advertisingRoute);
app.use("/", sendEmailRoute);

// Central error handler (including multer validation errors)
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  if (err.code === "LIMIT_FILE_SIZE") {
    return res
      .status(400)
      .json({ message: "Plik jest za duży. Maksymalny rozmiar zdjęcia to 8 MB." });
  }
  return res
    .status(err.statusCode || 400)
    .json({ message: err.message || "Wystąpił błąd serwera." });
});

// Ensure admin credential record is initialized on startup
getAdminRecord();

app.listen(PORT, () => {
  console.log(`Zefirka API server running on http://localhost:${PORT}`);
});
