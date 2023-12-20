import { CENTER } from "../constants";
import { instance } from "../../axios";

let getCenters = (studyId) => {
  return (dispatch) => {
    dispatch({
      type: CENTER.CENTER_GET_ALL,
    });
    instance({
      method: "GET",
      url: `/center/study/${studyId}`,
    })
      .then((results) => {
        dispatch({
          type: CENTER.CENTER_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: CENTER.CENTER_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
};

export { getCenters };
