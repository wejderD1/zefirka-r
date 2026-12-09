const Router = require("express");
const {
  getCategories,
  getAllProducts,
  getProductById,
  addNewProduct,
  updateProduct,
  removeProduct,
} = require("../controllers/productControllers");
const { requireAdmin } = require("../middleware/auth");
const { uploadProductImages } = require("../middleware/upload");

const router = new Router();

// Public read endpoints
router.get("/categories", getCategories);
router.get("/products", getAllProducts);
router.get("/products/:id", getProductById);

// Protected admin endpoints
router.post("/products", requireAdmin, addNewProduct);
router.post("/products/new-product", requireAdmin, addNewProduct);
router.patch("/products/:id", requireAdmin, updateProduct);
router.delete("/products/:id", requireAdmin, removeProduct);

// Protected image upload endpoint (supports single or multiple photos)
router.post(
  "/upload/products",
  requireAdmin,
  uploadProductImages.array("images", 10),
  (req, res) => {
    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ message: "Nie przesłano żadnego pliku graficznego." });
    }
    const files = req.files.map((file) => ({
      filename: file.filename,
      url: `/uploads/products/${file.filename}`,
    }));
    return res.status(201).json({ files });
  }
);

module.exports = router;
