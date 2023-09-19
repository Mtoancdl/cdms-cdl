import { KIT } from "../constants";
import { instance } from "../../axios";

let getKits = () => {
  return (dispatch) => {
    dispatch({
      type: KIT.KIT_GET_ALL,
    });
    instance({
      method: "GET",
      url: "/kit",
    })
      .then((results) => {
        dispatch({
          type: KIT.KIT_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: KIT.KIT_GET_ALL_SUCCESS,
          payload: error,
        });
      });
  };
};

let createKit = (body) => {
  return (dispatch) => {
    dispatch({
      type: KIT.KIT_CREATE,
    });
    instance
      .post("/kit", body)
      .then((results) => {
        dispatch({
          type: KIT.KIT_CREATE_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: KIT.KIT_CREATE_FAILURE,
          payload: error,
        });
      });
  };
};

export { createKit, getKits };
