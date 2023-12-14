import { MATERIAL } from "../constants";

const initialState = {
  materials: null,
  material: null,
  isLoadingMaterials: false,
  isLoadingMaterial: false,
  createdMaterial: false,
  error: null,
};

const materialReducer = (state = initialState, action = {}) => {
  switch (action.type) {
    case MATERIAL.MATERIAL_GET_ALL:
      return {
        ...state,
        tokenAccess: null,
        isLoadingMaterials: true,
        createdMaterial: false,
      };
    case MATERIAL.MATERIAL_GET_ALL_FAILURE:
      return {
        ...state,
        isLoadingMaterials: false,
        createdMaterial: false,
        error: action.payload,
      };
    case MATERIAL.MATERIAL_GET_ALL_SUCCESS:
      return {
        ...state,
        isLoadingMaterials: false,
        materials: action.payload,
        createdMaterial: false,
        error: null,
      };
    case MATERIAL.MATERIAL_CREATE:
      return {
        ...state,
        tokenAccess: null,
        isLoadingMaterial: false,
        createdMaterial: false,
      };
    case MATERIAL.MATERIAL_CREATE_FAILURE:
      return {
        ...state,
        isLoadingMaterial: false,
        createdMaterial: false,
        error: action.payload,
      };
    case MATERIAL.MATERIAL_CREATE_SUCCESS:
      return {
        ...state,
        isLoadingMaterial: false,
        material: action.payload,
        createdMaterial: true,
        error: null,
      };
    default:
      return state;
  }
};

export default materialReducer;
