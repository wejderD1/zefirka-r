const { v4: uuidv4 } = require("uuid");
const { readJson, writeJson } = require("../data/store");
const { CATEGORIES, resolveCategory } = require("../config/categories");

const PRODUCTS_FILE = "products.json";

function normalizeImages(pImg) {
  if (Array.isArray(pImg)) {
    const cleaned = pImg
      .map((item) => String(item || "").trim())
      .filter(Boolean);
    return cleaned.length > 0 ? cleaned : ["no-image-available.webp"];
  }
  if (typeof pImg === "string" && pImg.trim()) {
    return pImg
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return ["no-image-available.webp"];
}

function normalizeProductPayload(body, existing = null) {
  const resolved = resolveCategory(
    body.category ?? body.categorySlug ?? existing?.category,
    body.subcategory ?? existing?.subcategory
  );

  const pTitle =
    body.pTitle !== undefined
      ? String(body.pTitle).trim()
      : existing?.pTitle || "";

  const pDescription =
    body.pDescription !== undefined
      ? String(body.pDescription).trim()
      : existing?.pDescription || "";

  const pPrice =
    body.pPrice !== undefined
      ? String(body.pPrice).trim()
      : existing?.pPrice || "";

  const pImg =
    body.pImg !== undefined
      ? normalizeImages(body.pImg)
      : existing?.pImg || ["no-image-available.webp"];

  const featured =
    body.featured !== undefined
      ? Boolean(body.featured)
      : Boolean(existing?.featured);

  return {
    id: existing?.id || body.id || uuidv4(),
    category: resolved.category,
    categorySlug: resolved.categorySlug,
    subcategory: resolved.subcategory,
    pTitle,
    pDescription: pDescription || "brak opisu",
    pPrice: pPrice || "wycena indywidualna",
    pImg,
    featured,
  };
}

// GET /categories
const getCategories = (req, res) => {
  res.json(CATEGORIES);
};

// GET /products
const getAllProducts = (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  res.json(products);
};

// GET /products/:id
const getProductById = (req, res) => {
  const products = readJson(PRODUCTS_FILE, []);
  const found = products.find((p) => p.id === req.params.id);
  if (!found) {
    return res.status(404).json({ message: "Nie znaleziono produktu." });
  }
  return res.json(found);
};

// POST /products/new-product
const addNewProduct = (req, res) => {
  const body = req.body;
  if (!body || !String(body.pTitle || "").trim()) {
    return res
      .status(400)
      .json({ message: "Nazwa produktu jest wymagana." });
  }

  const products = readJson(PRODUCTS_FILE, []);
  const newProduct = normalizeProductPayload(body);

  if (products.some((p) => p.id === newProduct.id)) {
    newProduct.id = uuidv4();
  }

  products.unshift(newProduct);
  writeJson(PRODUCTS_FILE, products);

  return res.status(201).json(newProduct);
};

// PATCH /products/:id
const updateProduct = (req, res) => {
  const productId = req.params.id;
  const products = readJson(PRODUCTS_FILE, []);
  const index = products.findIndex((product) => product.id === productId);

  if (index === -1) {
    return res.status(404).json({ message: "Nie znaleziono produktu." });
  }

  const updated = normalizeProductPayload(req.body || {}, products[index]);
  if (!updated.pTitle) {
    return res
      .status(400)
      .json({ message: "Nazwa produktu nie może być pusta." });
  }

  products[index] = updated;
  writeJson(PRODUCTS_FILE, products);

  return res.status(200).json(updated);
};

// DELETE /products/:id
const removeProduct = (req, res) => {
  const productId = req.params.id;
  const products = readJson(PRODUCTS_FILE, []);
  const index = products.findIndex((product) => product.id === productId);

  if (index === -1) {
    return res
      .status(404)
      .json({ message: `Produkt o ID ${productId} nie został znaleziony.` });
  }

  const [removed] = products.splice(index, 1);
  writeJson(PRODUCTS_FILE, products);

  return res.status(200).json({
    id: removed.id,
    message: `Produkt „${removed.pTitle}” został usunięty.`,
  });
};

module.exports = {
  getCategories,
  getAllProducts,
  getProductById,
  addNewProduct,
  updateProduct,
  removeProduct,
};
