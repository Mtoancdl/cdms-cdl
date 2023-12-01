import { STUDYMATERIAL } from "../constants";
import { instance } from "../../axios";

let getStudyMaterials = () => {
  return (dispatch) => {
    dispatch({
      type: STUDYMATERIAL.STUDYMATERIAL_GET_ALL,
    });
    instance({
      method: "GET",
      url: "/studymaterial",
    })
      .then((results) => {
        dispatch({
          type: STUDYMATERIAL.STUDYMATERIAL_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: STUDYMATERIAL.STUDYMATERIAL_GET_ALL_SUCCESS,
          payload: error,
        });
      });
  };
};

let createStudyMaterial = (body) => {
  return (dispatch) => {
    dispatch({
      type: STUDYMATERIAL.STUDYMATERIAL_CREATE,
    });
    instance
      .post("/studymaterial", body)
      .then((results) => {
        dispatch({
          type: STUDYMATERIAL.STUDYMATERIAL_CREATE_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: STUDYMATERIAL.STUDYMATERIAL_CREATE_FAILURE,
          payload: error,
        });
      });
  };
};

export { createStudyMaterial, getStudyMaterials };
