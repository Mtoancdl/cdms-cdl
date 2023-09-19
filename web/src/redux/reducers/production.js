import { PRODUCTION } from "../constants";

const initialState = {
  productions: null,
  production: null,
  isLoadingProductions: false,
  isLoadingProduction: false,
  createdProduction: false,
  error: null,
};

const productionReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case PRODUCTION.PRODUCTION_GET_ALL:
      return {
        ...state,
        tokenAccess: null,
        isLoadingProductions: true,
        createdProduction: false,
      };
    case PRODUCTION.PRODUCTION_GET_ALL_FAILURE:
      return {
        ...state,
        isLoadingProductions: false,
        createdProduction: false,
        error: action.payload,
      };
    case PRODUCTION.PRODUCTION_GET_ALL_SUCCESS:
      return {
        ...state,
        isLoadingProductions: false,
        productions: action.payload,
        createdProduction: false,
        error: null,
      };
    case PRODUCTION.PRODUCTION_CREATE:
      return {
        ...state,
        tokenAccess: null,
        isLoadingProduction: true,
        createdProduction: false,
      };
    case PRODUCTION.PRODUCTION_CREATE_FAILURE:
      return {
        ...state,
        isLoadingProduction: false,
        createdProduction: false,
        error: action.payload,
      };
    case PRODUCTION.PRODUCTION_CREATE_SUCCESS:
      return {
        ...state,
        isLoadingProduction: false,
        production: action.payload,
        createdProduction: true,
        error: null,
      };
    default:
      return state;
  }
};

export default productionReducer;
