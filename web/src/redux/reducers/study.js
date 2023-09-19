import { STUDY } from "../constants";

const initialState = {
  studies: null,
  study: null,
  isLoadingStudies: false,
  isLoadingStudy: false,
  createdStudy: false,
  error: null,
};

const studyReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case STUDY.STUDY_GET_ALL:
      return {
        ...state,
        tokenAccess: null,
        isLoadingStudies: true,
        createdStudy: false,
      };
    case STUDY.STUDY_GET_ALL_FAILURE:
      return {
        ...state,
        isLoadingStudies: false,
        createdStudy: false,
        error: action.payload,
      };
    case STUDY.STUDY_GET_ALL_SUCCESS:
      return {
        ...state,
        isLoadingStudies: false,
        studies: action.payload,
        createdStudy: false,
        error: null,
      };
    case STUDY.STUDY_CREATE:
      return {
        ...state,
        tokenAccess: null,
        isLoadingStudy: true,
        createdStudy: false,
      };
    case STUDY.STUDY_CREATE_FAILURE:
      return {
        ...state,
        isLoadingStudy: false,
        createdStudy: false,
        error: action.payload,
      };
    case STUDY.STUDY_CREATE_SUCCESS:
      return {
        ...state,
        isLoadingStudy: false,
        study: action.payload,
        createdStudy: true,
        error: null,
      };
    default:
      return state;
  }
};

export default studyReducer;
