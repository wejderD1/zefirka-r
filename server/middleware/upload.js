const path = require("path");
const fs = require("fs");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");

const ALLOWED_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

const ALLOWED_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);

function createImageUploader(folderName) {
  const destinationDir = path.join(
    __dirname,
    "..",
    "public",
    "uploads",
    folderName
  );
  fs.mkdirSync(destinationDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, destinationDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeExt = ALLOWED_EXTS.has(ext) ? ext : ".jpg";
      cb(null, `${Date.now()}-${uuidv4().slice(0, 8)}${safeExt}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ALLOWED_MIMES.has(file.mimetype) && ALLOWED_EXTS.has(ext)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Dozwolone są wyłącznie pliki graficzne (JPG, PNG, WEBP, AVIF)."
        )
      );
    }
  };

  return multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 8 * 1024 * 1024, // 8MB per image
      files: 10,
    },
  });
}

const uploadProductImages = createImageUploader("products");
const uploadAdImage = createImageUploader("ads");

module.exports = {
  uploadProductImages,
  uploadAdImage,
};
