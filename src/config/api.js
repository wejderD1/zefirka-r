export const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

export const IS_DEMO_MODE =
  process.env.REACT_APP_DEMO_MODE === "true" ||
  (typeof window !== "undefined" && /\.github\.io$/i.test(window.location.hostname));

export const DEMO_CREDENTIALS = {
  username: "demo",
  password: "Recruiter2026!",
};

export const CATEGORIES_CONFIG = [
  {
    id: "torty",
    name: "Torty",
    tagline: "Autorskie kompozycje na wyjątkowe okazje",
    description:
      "Torty biszkoptowe, aksamitne torty musowe, klasyczne Opery, aromatyczne miodowniki oraz chrupiące napoleony.",
    subcategories: [
      "Biszkoptowe",
      "Musowe",
      "Opera",
      "Miodowniki",
      "Napoleony",
    ],
  },
  {
    id: "desery-musowe",
    name: "Desery musowe",
    tagline: "Finezyjne monoporcje pełne smaku",
    description:
      "Lekkie desery porcjowane z aksamitnym musem, owocowym wkładem i lustrzaną glazurą lub zamszem.",
    subcategories: ["Monoporcje musowe"],
  },
  {
    id: "mochi",
    name: "Mochi",
    tagline: "Japońska delikatność w trzech odsłonach",
    description:
      "Ręcznie lepione ryżowe deserki mochi z kremowym wnętrzem — klasyczne, alkoholowe 18+ oraz lodowe.",
    subcategories: ["Klasyczne", "Alkoholowe", "Lodowe"],
  },
  {
    id: "male-slodkosci",
    name: "Małe słodkości",
    tagline: "Rzemieślnicze przysmaki do kawy i na prezent",
    description:
      "Wyraziste ciastka Kartofel, efektowne ciastka na patyku oraz kremowe batoniki twarogowe.",
    subcategories: [
      "Ciastka Kartofel",
      "Ciastka na patyku",
      "Batoniki twarogowe",
    ],
  },
];

const PUBLIC_BASE = (process.env.PUBLIC_URL || "").replace(/\/$/, "");

export function isPlaceholderImage(img) {
  if (!img || typeof img !== "string") return true;
  const trimmed = img.trim();
  return !trimmed || trimmed === "no-image-available.webp";
}

export function getProductImageUrl(img) {
  if (isPlaceholderImage(img)) return null;
  const trimmed = img.trim();
  if (/^(https?:|data:image\/)/i.test(trimmed)) return trimmed;
  if (IS_DEMO_MODE) {
    return `${PUBLIC_BASE}/demo-uploads/products/${encodeURIComponent(trimmed)}`;
  }
  if (trimmed.startsWith("/uploads/")) return `${API_URL}${trimmed}`;
  return `${API_URL}/uploads/products/${encodeURIComponent(trimmed)}`;
}

export function getAdImageUrl(img) {
  if (!img || typeof img !== "string" || !img.trim()) return null;
  const trimmed = img.trim();
  if (/^(https?:|data:image\/)/i.test(trimmed)) return trimmed;
  if (IS_DEMO_MODE) {
    return `${PUBLIC_BASE}/demo-uploads/ads/${encodeURIComponent(trimmed)}`;
  }
  if (trimmed.startsWith("/uploads/")) return `${API_URL}${trimmed}`;
  return `${API_URL}/uploads/ads/${encodeURIComponent(trimmed)}`;
}

export function formatPrice(price) {
  if (!price) return "Wycena indywidualna";
  const str = String(price).trim();
  if (
    !str ||
    str.toLowerCase() === "brak ceny" ||
    str.toLowerCase() === "wycena indywidualna"
  ) {
    return "Wycena indywidualna";
  }
  if (/^\d+([.,]\d+)?$/.test(str)) {
    return `${str} zł`;
  }
  return str;
}
