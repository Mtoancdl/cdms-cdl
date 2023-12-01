import { STUDYMATERIAL } from "../constants";

const initialState = {
  studyMaterials: null,
  studyMaterial: null,
  isLoadingStudyMaterials: false,
  isLoadingStudyMaterial: false,
  createdStudyMaterial: false,
  error: null,
};

const studyMaterialReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case STUDYMATERIAL.STUDYMATERIAL_GET_ALL:
      return {
        ...state,
        tokenAccess: null,
        isLoadingStudyMaterials: true,
        createdStudyMaterial: false,
      };
    case STUDYMATERIAL.STUDYMATERIAL_GET_ALL_FAILURE:
      return {
        ...state,
        isLoadingStudyMaterials: false,
        createdStudyMaterial: false,
        error: action.payload,
      };
    case STUDYMATERIAL.STUDYMATERIAL_GET_ALL_SUCCESS:
      return {
        ...state,
        isLoadingStudyMaterials: false,
        studyMaterials: action.payload,
        createdStudyMaterial: false,
        error: null,
      };
    case STUDYMATERIAL.STUDYMATERIAL_CREATE:
      return {
        ...state,
        tokenAccess: null,
        isLoadingStudyMaterial: false,
        createdStudyMaterial: false,
      };
    case STUDYMATERIAL.STUDYMATERIAL_CREATE_FAILURE:
      return {
        ...state,
        isLoadingStudyMaterial: false,
        createdStudyMaterial: false,
        error: action.payload,
      };
    case STUDYMATERIAL.STUDYMATERIAL_CREATE_SUCCESS:
      return {
        ...state,
        isLoadingStudyMaterial: false,
        studyMaterial: action.payload,
        createdStudyMaterial: true,
        error: null,
      };
    default:
      return state;
  }
};

export default studyMaterialReducer;
