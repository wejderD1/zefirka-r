import { v4 as uuidv4 } from "uuid";
import { CATEGORIES_CONFIG } from "../config/api";
import { DEMO_ADS, DEMO_PRODUCTS } from "../data/demoData";

const PRODUCTS_KEY = "zefirka_demo_products_v1";
const ADS_KEY = "zefirka_demo_ads_v1";
const VISITS_KEY = "zefirka_demo_visits_v1";

function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const cloned = JSON.parse(JSON.stringify(fallback));
  writeStore(key, cloned);
  return cloned;
}

function writeStore(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // storage quota exceeded
  }
}

export function resetDemoStore() {
  writeStore(PRODUCTS_KEY, DEMO_PRODUCTS);
  writeStore(ADS_KEY, DEMO_ADS);
  return {
    products: JSON.parse(JSON.stringify(DEMO_PRODUCTS)),
    ads: JSON.parse(JSON.stringify(DEMO_ADS)),
  };
}

function fileToCompressedDataUrl(file, maxDim = 820) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Nie udało się odczytać pliku."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        try {
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        } catch {
          resolve(String(reader.result));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function resolveCategorySlug(categoryName) {
  const found = CATEGORIES_CONFIG.find(
    (c) => c.name.toLowerCase() === String(categoryName || "").toLowerCase()
  );
  return found ? found.id : CATEGORIES_CONFIG[0].id;
}

export async function handleDemoRequest(url, method = "GET", body = null) {
  const path = url.replace(/^https?:\/\/[^/]+/i, "").replace(/^\/api/, "");
  const upperMethod = String(method || "GET").toUpperCase();

  // Categories
  if (path === "/categories" && upperMethod === "GET") {
    return CATEGORIES_CONFIG;
  }

  // User visits counter
  if (path === "/user-count") {
    let count = Number(localStorage.getItem(VISITS_KEY) || 128);
    if (upperMethod === "POST") {
      count += 1;
      localStorage.setItem(VISITS_KEY, String(count));
    }
    return count;
  }

  // Contact form simulation
  if (path === "/send-email" && upperMethod === "POST") {
    return {
      message:
        "Dziękujemy! (Tryb Demo GitHub Pages — wiadomość została zasymulowana poprawnie).",
    };
  }

  // Product image upload -> compressed Data URL
  if (path === "/upload/products" && upperMethod === "POST") {
    const files = body instanceof FormData ? body.getAll("images") : [];
    const uploaded = [];
    for (const file of files) {
      if (file instanceof File) {
        const dataUrl = await fileToCompressedDataUrl(file);
        uploaded.push({ filename: dataUrl, url: dataUrl });
      }
    }
    return { files: uploaded };
  }

  // Ad image upload -> compressed Data URL
  if (path === "/upload/ads" && upperMethod === "POST") {
    const file = body instanceof FormData ? body.get("image") : null;
    if (file instanceof File) {
      const dataUrl = await fileToCompressedDataUrl(file);
      return { filename: dataUrl, url: dataUrl };
    }
    throw new Error("Nie wybrano pliku graficznego.");
  }

  // Products CRUD
  if (path === "/products" && upperMethod === "GET") {
    return readStore(PRODUCTS_KEY, DEMO_PRODUCTS);
  }

  if (
    (path === "/products" || path === "/products/new-product") &&
    upperMethod === "POST"
  ) {
    const payload = typeof body === "string" ? JSON.parse(body) : body || {};
    const products = readStore(PRODUCTS_KEY, DEMO_PRODUCTS);
    const created = {
      id: uuidv4(),
      category: payload.category || CATEGORIES_CONFIG[0].name,
      categorySlug: resolveCategorySlug(payload.category),
      subcategory: payload.subcategory || CATEGORIES_CONFIG[0].subcategories[0],
      pTitle: String(payload.pTitle || "").trim(),
      pDescription: String(payload.pDescription || "brak opisu").trim(),
      pPrice: String(payload.pPrice || "wycena indywidualna").trim(),
      pImg:
        Array.isArray(payload.pImg) && payload.pImg.length > 0
          ? payload.pImg
          : ["no-image-available.webp"],
      featured: true,
    };
    products.unshift(created);
    writeStore(PRODUCTS_KEY, products);
    return created;
  }

  if (path.startsWith("/products/")) {
    const id = path.slice("/products/".length);
    const products = readStore(PRODUCTS_KEY, DEMO_PRODUCTS);
    const idx = products.findIndex((p) => p.id === id);

    if (upperMethod === "GET") {
      if (idx === -1) throw new Error("Nie znaleziono produktu.");
      return products[idx];
    }

    if (upperMethod === "PATCH") {
      if (idx === -1) throw new Error("Nie znaleziono produktu.");
      const patch = typeof body === "string" ? JSON.parse(body) : body || {};
      const updated = {
        ...products[idx],
        ...patch,
        categorySlug: resolveCategorySlug(
          patch.category || products[idx].category
        ),
      };
      products[idx] = updated;
      writeStore(PRODUCTS_KEY, products);
      return updated;
    }

    if (upperMethod === "DELETE") {
      if (idx === -1) throw new Error("Nie znaleziono produktu.");
      const [removed] = products.splice(idx, 1);
      writeStore(PRODUCTS_KEY, products);
      return { id: removed.id, message: `Usunięto „${removed.pTitle}”.` };
    }
  }

  // Announcements CRUD
  if (path === "/advertising" && upperMethod === "GET") {
    return readStore(ADS_KEY, DEMO_ADS);
  }

  if (
    (path === "/advertising" || path === "/advertising/new-advertising") &&
    upperMethod === "POST"
  ) {
    const payload = typeof body === "string" ? JSON.parse(body) : body || {};
    const ads = readStore(ADS_KEY, DEMO_ADS);
    const created = {
      id: uuidv4(),
      aTitle: String(payload.aTitle || "").trim(),
      aDesc: String(payload.aDesc || "").trim(),
      aNote: String(payload.aNote || "").trim(),
      aImg: String(payload.aImg || "").trim(),
    };
    ads.unshift(created);
    writeStore(ADS_KEY, ads);
    return created;
  }

  if (path.startsWith("/advertising/")) {
    const id = path.slice("/advertising/".length);
    const ads = readStore(ADS_KEY, DEMO_ADS);
    const idx = ads.findIndex((a) => a.id === id);

    if (upperMethod === "PATCH") {
      if (idx === -1) throw new Error("Nie znaleziono ogłoszenia.");
      const patch = typeof body === "string" ? JSON.parse(body) : body || {};
      ads[idx] = { ...ads[idx], ...patch };
      writeStore(ADS_KEY, ads);
      return ads[idx];
    }

    if (upperMethod === "DELETE") {
      if (idx === -1) throw new Error("Nie znaleziono ogłoszenia.");
      ads.splice(idx, 1);
      writeStore(ADS_KEY, ads);
      return { id, message: "Ogłoszenie zostało usunięte." };
    }
  }

  return {};
}
