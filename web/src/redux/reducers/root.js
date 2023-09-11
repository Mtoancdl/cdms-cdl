import { ROOT } from "../constants";

const initialState = {
  tokenAccess: null,
  isLoadingLogin: false,
  error: null,
};

const rootReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case ROOT.LOGIN_REQUEST:
      return {
        ...state,
        tokenAccess: null,
        isLoadingLogin: true,
      };
    case ROOT.LOGIN_FAILURE:
      return {
        ...state,
        isLoadingLogin: false,
        error: action.payload,
      };
    case ROOT.LOGIN_SUCCESS:
      return {
        ...state,
        isLoadingLogin: false,
        tokenAccess: action.payload.tokenAccess,
        error: null,
      };
    case ROOT.LOGOUT:
      return {
        isLoadingLogin: false,
        tokenAccess: null,
        error: null,
      };
    case ROOT.UPDATE_TOKEN:
      return {
        ...state,
        tokenAccess: action.payload,
      };
    default:
      return state;
  }
};

export default rootReducer;
