const Router = require("express");
const {
  getAds,
  addAds,
  updateAds,
  removeAds,
} = require("../controllers/adsControllers");
const { requireAdmin } = require("../middleware/auth");
const { uploadAdImage } = require("../middleware/upload");

const router = new Router();

// Public GET
router.get("/advertising", getAds);

// Protected admin mutations
router.post("/advertising", requireAdmin, addAds);
router.post("/advertising/new-advertising", requireAdmin, addAds);
router.patch("/advertising/:id", requireAdmin, updateAds);
router.delete("/advertising/:id", requireAdmin, removeAds);

// Protected ad image upload
router.post(
  "/upload/ads",
  requireAdmin,
  uploadAdImage.single("image"),
  (req, res) => {
    if (!req.file) {
      return res
        .status(400)
        .json({ message: "Nie przesłano żadnego pliku graficznego." });
    }
    return res.status(201).json({
      filename: req.file.filename,
      url: `/uploads/ads/${req.file.filename}`,
    });
  }
);

module.exports = router;
