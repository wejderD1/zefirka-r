import {
  ADD_ITEM,
  SELECT_ITEM,
  FETCHED_ITEM,
  DELETE_ITEM,
  UPDATE_ITEM,
  CLEAR_SELECT_ITEM,
} from "../actions/types";

const initialState = {
  products: {
    itemsList: [],
    oneProduct: null,
  },
  ads: {
    itemsList: [],
    oneProduct: null,
  },
};

const universalReducer = (state = initialState, action) => {
  const { entity, item, id } = action.payload || {};
  if (!entity || !state[entity]) return state;

  switch (action.type) {
    case FETCHED_ITEM:
      return {
        ...state,
        [entity]: {
          ...state[entity],
          itemsList: Array.isArray(item) ? item : [],
        },
      };

    case ADD_ITEM:
      if (!item || !item.id) return state;
      return {
        ...state,
        [entity]: {
          ...state[entity],
          itemsList: [
            item,
            ...state[entity].itemsList.filter((el) => el.id !== item.id),
          ],
        },
      };

    case SELECT_ITEM:
      return {
        ...state,
        [entity]: {
          ...state[entity],
          oneProduct:
            state[entity].itemsList.find((el) => el.id === id) || null,
        },
      };

    case CLEAR_SELECT_ITEM:
      return {
        ...state,
        [entity]: {
          ...state[entity],
          oneProduct: null,
        },
      };

    case DELETE_ITEM:
      return {
        ...state,
        [entity]: {
          ...state[entity],
          itemsList: state[entity].itemsList.filter((el) => el.id !== id),
          oneProduct:
            state[entity].oneProduct?.id === id
              ? null
              : state[entity].oneProduct,
        },
      };

    case UPDATE_ITEM:
      if (!item || !item.id) return state;
      return {
        ...state,
        [entity]: {
          ...state[entity],
          itemsList: state[entity].itemsList.map((el) =>
            el.id === item.id ? { ...el, ...item } : el
          ),
          oneProduct:
            state[entity].oneProduct?.id === item.id
              ? { ...state[entity].oneProduct, ...item }
              : state[entity].oneProduct,
        },
      };

    default:
      return state;
  }
};

export default universalReducer;
