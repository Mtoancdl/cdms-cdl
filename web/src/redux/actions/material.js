import { MATERIAL } from "../constants";
import { instance } from "../../axios";

let getMaterials = (studyId) => {
  return (dispatch) => {
    dispatch({
      type: MATERIAL.MATERIAL_GET_ALL,
    });
    instance({
      method: "GET",
      url: `/material/study/${studyId}/stock`,
    })
      .then((results) => {
        dispatch({
          type: MATERIAL.MATERIAL_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: MATERIAL.MATERIAL_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
};

let getMaterialsByCenter = (centerId) => {
  return (dispatch) => {
    dispatch({
      type: MATERIAL.MATERIAL_GET_ALL,
    });
    instance({
      method: "GET",
      url: `/material/center/${centerId}`,
    })
      .then((results) => {
        dispatch({
          type: MATERIAL.MATERIAL_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: MATERIAL.MATERIAL_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
}

let createMaterial = (body) => {
  return (dispatch) => {
    dispatch({
      type: MATERIAL.MATERIAL_CREATE,
    });
    instance
      .post("/material", body)
      .then((results) => {
        dispatch({
          type: MATERIAL.MATERIAL_CREATE_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: MATERIAL.MATERIAL_CREATE_FAILURE,
          payload: error,
        });
      });
  };
};

export { createMaterial, getMaterials, getMaterialsByCenter };
