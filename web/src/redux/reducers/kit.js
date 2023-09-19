import { KIT } from "../constants";

const initialState = {
  kits: null,
  kit: null,
  isLoadingKits: false,
  isLoadingKit: false,
  createdKit: false,
  error: null,
};

const kitReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case KIT.KIT_GET_ALL:
      return {
        ...state,
        tokenAccess: null,
        isLoadingKits: true,
        createdKit: false,
      };
    case KIT.KIT_GET_ALL_FAILURE:
      return {
        ...state,
        isLoadingKits: false,
        createdKit: false,
        error: action.payload,
      };
    case KIT.KIT_GET_ALL_SUCCESS:
      return {
        ...state,
        isLoadingKits: false,
        kits: action.payload,
        createdKit: false,
        error: null,
      };
    case KIT.KIT_CREATE:
      return {
        ...state,
        tokenAccess: null,
        isLoadingKit: false,
        createdKit: false,
      };
    case KIT.KIT_CREATE_FAILURE:
      return {
        ...state,
        isLoadingKit: false,
        createdKit: false,
        error: action.payload,
      };
    case KIT.KIT_CREATE_SUCCESS:
      return {
        ...state,
        isLoadingKit: false,
        kit: action.payload,
        createdKit: true,
        error: null,
      };
    default:
      return state;
  }
};

export default kitReducer;
