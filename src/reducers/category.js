import { CATEGORIES_CONFIG } from "../config/api";

const initialState = {
  categories: CATEGORIES_CONFIG,
  categoryList: CATEGORIES_CONFIG.map((c) => c.name),
  activeCategory: "Wszystkie",
  activeSubcategory: "Wszystkie",
};

const categoryReducer = (state = initialState, action) => {
  switch (action.type) {
    case "CATEGORIES_CHANGED":
      return {
        ...state,
        activeCategory: action.payload,
        activeSubcategory: "Wszystkie",
      };

    case "SUBCATEGORY_CHANGED":
      return {
        ...state,
        activeSubcategory: action.payload,
      };

    default:
      return state;
  }
};

export default categoryReducer;
