import { SPONSOR } from "../constants";

const initialState = {
  sponsor: null,
  sponsors: null,
  isLoadingSponsors: false,
  createdSponsor: false,
  isLoadingSponsor: false,
  error: null,
};

const userReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case SPONSOR.SPONSOR_GET_ALL:
      return {
        ...state,
        tokenAccess: null,
        isLoadingSponsors: true,
        createdSponsor: false,
      };
    case SPONSOR.SPONSOR_GET_ALL_FAILURE:
      return {
        ...state,
        isLoadingSponsors: false,
        createdSponsor: false,
        error: action.payload,
      };
    case SPONSOR.SPONSOR_GET_ALL_SUCCESS:
      return {
        ...state,
        isLoadingSponsors: false,
        sponsors: action.payload,
        createdSponsor: false,
        error: null,
      };
    default:
      return state;
  }
};

export default userReducer;
