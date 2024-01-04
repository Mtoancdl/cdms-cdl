import { USER } from "../constants";
import { instance } from "../../axios";

let getUsers = () => {
  return (dispatch) => {
    dispatch({
      type: USER.USER_GET_ALL,
    });
    instance({
      method: "GET",
      url: "/user/users",
    })
      .then((results) => {
        dispatch({
          type: USER.USER_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: USER.USER_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
};

let getCenterUsers = (centerId) => {
  return (dispatch) => {
    dispatch({
      type: USER.USER_GET_ALL,
    });
    instance({
      method: "GET",
      url: `/user/center/${centerId}`,
    })
      .then((results) => {
        dispatch({
          type: USER.USER_GET_ALL_SUCCESS,
          payload: {
            employees: results.data.employees,
            monitors: results.data.monitors,
          },
        });
      })
      .catch((error) => {
        dispatch({
          type: USER.USER_GET_ALL_FAILURE,
          payload: error,
        });
      });
  };
};

let setUserAction = (user) => {
  return (dispatch) => {
    dispatch({
      type: USER.SET_USER,
      payload: user,
    });
  };
};

let cleanUserAction = () => {
  return (dispatch) => {
    dispatch({
      type: USER.CLEAN_USER,
    });
  };
};

export { setUserAction, cleanUserAction, getUsers, getCenterUsers };
