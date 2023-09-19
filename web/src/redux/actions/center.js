import { CENTER } from "../constants";
import { instance } from "../../axios";

let getCenters = () => {
  return (dispatch) => {
    dispatch({
      type: CENTER.CENTER_GET_ALL,
    });
    instance({
      method: "GET",
      url: "/center",
    })
      .then((results) => {
        dispatch({
          type: CENTER.CENTER_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: CENTER.CENTER_GET_ALL_SUCCESS,
          payload: error,
        });
      });
  };
};

export { getCenters };
