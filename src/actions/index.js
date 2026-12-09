export const categoriesChanged = (category) => ({
  type: "CATEGORIES_CHANGED",
  payload: category,
});

export const subcategoryChanged = (subcategory) => ({
  type: "SUBCATEGORY_CHANGED",
  payload: subcategory,
});
