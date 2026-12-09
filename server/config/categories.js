const CATEGORIES = [
  {
    id: "torty",
    name: "Torty",
    tagline: "Autorskie kompozycje na wyjątkowe okazje",
    description:
      "Torty biszkoptowe, aksamitne torty musowe, klasyczne Opery, aromatyczne miodowniki oraz chrupiące napoleony przygotowywane na zamówienie.",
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
      "Lekkie desery porcjowane z aksamitnym musem, owocowym wnętrzem i eleganckim wykończeniem zamszem lub lustrzaną glazurą.",
    subcategories: ["Monoporcje musowe"],
  },
  {
    id: "mochi",
    name: "Mochi",
    tagline: "Japońska delikatność w trzech odsłonach",
    description:
      "Ręcznie lepione ryżowe deserki mochi z kremowymi nadzieniami — w wersji klasycznej, alkoholowej 18+ oraz lodowej.",
    subcategories: ["Klasyczne", "Alkoholowe", "Lodowe"],
  },
  {
    id: "male-slodkosci",
    name: "Małe słodkości",
    tagline: "Rzemieślnicze przysmaki do kawy i na prezent",
    description:
      "Wyraziste ciastka Kartofel, efektowne ciastka na patyku oraz kremowe batoniki twarogowe w czekoladowej polewie.",
    subcategories: [
      "Ciastka Kartofel",
      "Ciastka na patyku",
      "Batoniki twarogowe",
    ],
  },
];

const LEGACY_CATEGORY_MAP = {
  "torty biszkoptowe": { category: "Torty", categorySlug: "torty", subcategory: "Biszkoptowe" },
  "torty musowe": { category: "Torty", categorySlug: "torty", subcategory: "Musowe" },
  "torty Opera": { category: "Torty", categorySlug: "torty", subcategory: "Opera" },
  "miodowniki": { category: "Torty", categorySlug: "torty", subcategory: "Miodowniki" },
  "napoleony": { category: "Torty", categorySlug: "torty", subcategory: "Napoleony" },
  "desery musowe": { category: "Desery musowe", categorySlug: "desery-musowe", subcategory: "Monoporcje musowe" },
  "moti": { category: "Mochi", categorySlug: "mochi", subcategory: "Klasyczne" },
  "moti alkogolowe": { category: "Mochi", categorySlug: "mochi", subcategory: "Alkoholowe" },
  "moti lodowe": { category: "Mochi", categorySlug: "mochi", subcategory: "Lodowe" },
  "ciastka Kartofel": { category: "Małe słodkości", categorySlug: "male-slodkosci", subcategory: "Ciastka Kartofel" },
  "ciastka na patyku": { category: "Małe słodkości", categorySlug: "male-slodkosci", subcategory: "Ciastka na patyku" },
  "batoniki twarogowe": { category: "Małe słodkości", categorySlug: "male-slodkosci", subcategory: "Batoniki twarogowe" },
};

function resolveCategory(categoryInput, subcategoryInput = "") {
  if (categoryInput && LEGACY_CATEGORY_MAP[categoryInput]) {
    return LEGACY_CATEGORY_MAP[categoryInput];
  }

  const found = CATEGORIES.find(
    (c) =>
      c.name.toLowerCase() === String(categoryInput || "").toLowerCase() ||
      c.id === String(categoryInput || "").toLowerCase()
  );

  if (found) {
    const validSub = found.subcategories.includes(subcategoryInput)
      ? subcategoryInput
      : found.subcategories[0];
    return {
      category: found.name,
      categorySlug: found.id,
      subcategory: validSub,
    };
  }

  return {
    category: CATEGORIES[0].name,
    categorySlug: CATEGORIES[0].id,
    subcategory: CATEGORIES[0].subcategories[0],
  };
}

module.exports = {
  CATEGORIES,
  LEGACY_CATEGORY_MAP,
  resolveCategory,
};
