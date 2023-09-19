import { USER } from "../constants";

const initialState = {
  user: null,
  users: null,
  isLoadingUsers: false,
  createdUser: false,
  isLoadingUser: true,
  error: null,
};

const userReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case USER.USER_GET_ALL:
      return {
        ...state,
        tokenAccess: null,
        isLoadingUsers: true,
        createdUser: false,
      };
    case USER.USER_GET_ALL_FAILURE:
      return {
        ...state,
        isLoadingUsers: false,
        createdUser: false,
        error: action.payload,
      };
    case USER.USER_GET_ALL_SUCCESS:
      return {
        ...state,
        isLoadingUsers: false,
        users: action.payload,
        createdUser: false,
        error: null,
      };
    case USER.SET_USER:
      return {
        ...state,
        isLoadingUser: false,
        user: action.payload,
      };
    case USER.CLEAN_USER:
      return {
        ...state,
        user: null,
      };
    default:
      return state;
  }
};

export default userReducer;
