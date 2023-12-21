import { SPONSOR } from "../constants";
import { instance } from "../../axios";

let getSponsors = () => {
  return (dispatch) => {
    dispatch({
      type: SPONSOR.SPONSOR_GET_ALL,
    });
    instance({
      method: "GET",
      url: "/sponsor",
    })
      .then((results) => {
        dispatch({
          type: SPONSOR.SPONSOR_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: SPONSOR.SPONSOR_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
};

export { getSponsors };
