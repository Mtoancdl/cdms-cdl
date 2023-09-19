import { ORDER } from "../constants";
import { instance } from "../../axios";

let getOrders = () => {
  return (dispatch) => {
    dispatch({
      type: ORDER.ORDER_GET_ALL,
    });
    instance({
      method: "GET",
      url: "/order",
    })
      .then((results) => {
        dispatch({
          type: ORDER.ORDER_GET_ALL_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: ORDER.ORDER_GET_ALL_SUCCESS,
          payload: error,
        });
      });
  };
};

let createOrder = (body) => {
  return (dispatch) => {
    dispatch({
      type: ORDER.ORDER_CREATE,
    });
    instance
      .post("/order", body)
      .then((results) => {
        dispatch({
          type: ORDER.ORDER_CREATE_SUCCESS,
          payload: results.data,
        });
      })
      .catch((error) => {
        dispatch({
          type: ORDER.ORDER_CREATE_FAILURE,
          payload: error,
        });
      });
  };
};

export { createOrder, getOrders };
