const fs = require("fs");
const path = require("path");

function getFilePath(filename) {
  return path.join(__dirname, "..", "public", filename);
}

function readJson(filename, fallback = []) {
  const filePath = getFilePath(filename);
  try {
    if (!fs.existsSync(filePath)) {
      writeJson(filename, fallback);
      return fallback;
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${filename}:`, err);
    return fallback;
  }
}

function writeJson(filename, data) {
  const filePath = getFilePath(filename);
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}

module.exports = {
  readJson,
  writeJson,
};
