const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const ADMIN_STORE_PATH = path.join(__dirname, "..", "data", "admin.json");

function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16) {
    return process.env.JWT_SECRET.trim();
  }
  const existing = readAdminFile();
  if (existing && existing.jwtSecret) {
    return existing.jwtSecret;
  }
  const generated = crypto.randomBytes(48).toString("hex");
  writeAdminFile({ ...(existing || getInitialAdminRecord()), jwtSecret: generated });
  return generated;
}

function readAdminFile() {
  try {
    if (fs.existsSync(ADMIN_STORE_PATH)) {
      return JSON.parse(fs.readFileSync(ADMIN_STORE_PATH, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to read admin config file:", err);
  }
  return null;
}

function writeAdminFile(record) {
  const tmp = `${ADMIN_STORE_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(record, null, 2), "utf-8");
  fs.renameSync(tmp, ADMIN_STORE_PATH);
}

function getInitialAdminRecord() {
  const username = (process.env.ADMIN_USERNAME || "valentyna").trim();
  let passwordHash = process.env.ADMIN_PASSWORD_HASH
    ? process.env.ADMIN_PASSWORD_HASH.trim()
    : null;

  if (!passwordHash) {
    const plain = process.env.ADMIN_PASSWORD || "Zefirka2026!";
    passwordHash = bcrypt.hashSync(plain, 12);
  }

  return {
    username,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
}

function getAdminRecord() {
  const fromFile = readAdminFile();
  if (fromFile && fromFile.username && fromFile.passwordHash) {
    return fromFile;
  }
  const initial = getInitialAdminRecord();
  writeAdminFile(initial);
  return initial;
}

async function verifyCredentials(username, password) {
  const record = getAdminRecord();
  const normalizedInput = String(username || "").trim().toLowerCase();
  const normalizedStored = String(record.username || "").trim().toLowerCase();

  const passwordValid = await bcrypt.compare(
    String(password || ""),
    record.passwordHash
  );

  if (normalizedInput !== normalizedStored || !passwordValid) {
    return null;
  }

  return { username: record.username, role: "admin" };
}

async function updateAdminCredentials({ currentPassword, newUsername, newPassword }) {
  const record = getAdminRecord();
  const valid = await bcrypt.compare(String(currentPassword || ""), record.passwordHash);
  if (!valid) {
    const error = new Error("Obecne hasło jest nieprawidłowe.");
    error.statusCode = 401;
    throw error;
  }

  const trimmedUsername = (newUsername || record.username).trim();
  if (trimmedUsername.length < 3) {
    const error = new Error("Login musi mieć co najmniej 3 znaki.");
    error.statusCode = 400;
    throw error;
  }

  let passwordHash = record.passwordHash;
  if (newPassword) {
    if (String(newPassword).length < 8) {
      const error = new Error("Nowe hasło musi mieć co najmniej 8 znaków.");
      error.statusCode = 400;
      throw error;
    }
    passwordHash = await bcrypt.hash(String(newPassword), 12);
  }

  const updated = {
    ...record,
    username: trimmedUsername,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  writeAdminFile(updated);
  return { username: updated.username, role: "admin" };
}

function signAdminToken(user) {
  return jwt.sign(
    { username: user.username, role: user.role },
    getJwtSecret(),
    { expiresIn: "12h" }
  );
}

function verifyAdminToken(token) {
  return jwt.verify(token, getJwtSecret());
}

module.exports = {
  getAdminRecord,
  verifyCredentials,
  updateAdminCredentials,
  signAdminToken,
  verifyAdminToken,
};
