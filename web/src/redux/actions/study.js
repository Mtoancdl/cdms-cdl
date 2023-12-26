import { STUDY } from "../constants";
import { instance } from "../../axios";

let getStudies = () => {
  return (dispatch) => {
    dispatch({
      type: STUDY.STUDY_GET_ALL,
    });
    instance({
      method: "GET",
      url: "/study",
    })
      .then((results) => {
        dispatch({
          type: STUDY.STUDY_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: STUDY.STUDY_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
};

let getStudiesBySponsor = (sponsorId) => {
  return (dispatch) => {
    dispatch({
      type: STUDY.STUDY_GET_ALL,
    });
    instance({
      method: "GET",
      url: `/study/sponsor/${sponsorId}`,
    })
      .then((results) => {
        dispatch({
          type: STUDY.STUDY_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: STUDY.STUDY_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
};

let createStudy = (body) => {
  return (dispatch) => {
    dispatch({
      type: STUDY.STUDY_CREATE,
    });
    instance
      .post("/study", body)
      .then((results) => {
        dispatch({
          type: STUDY.STUDY_CREATE_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: STUDY.STUDY_CREATE_FAILURE,
          payload: error,
        });
      });
  };
};

export { createStudy, getStudies, getStudiesBySponsor };
