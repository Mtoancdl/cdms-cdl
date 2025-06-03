import { SAMPLE } from "../constants";
import { instance } from "../../axios";

let getSamplesByPatientId = async (patientId) => {
    return (dispatch) => {
        dispatch({
            type: SAMPLE.SAMPLE_GET_ALL,
        });
        instance({
            method: "GET",
            url: `/sample/patient/${patientId}`,
        })
            .then((results) => {
                dispatch({
                    type: SAMPLE.SAMPLE_GET_ALL_SUCCESS,
                    payload: results.data,
                });
            })
            .catch((error) => {
                dispatch({
                    type: SAMPLE.SAMPLE_GET_ALL_FAILURE,
                    payload: error,
                });
            });
    }
}

let createSample = (body) => {
    return async (dispatch) => {
        dispatch({
            type: SAMPLE.SAMPLE_CREATE,
        });
        try {
            const results = await instance.post("/sample", body);
            dispatch({
                type: SAMPLE.SAMPLE_CREATE_SUCCESS,
                payload: results.data,
            });
            return results; 
        } catch (error) {
            dispatch({
                type: SAMPLE.SAMPLE_CREATE_FAILURE,
                payload: error,
            });
        }
    };
};

let editSample = (id, body) => {
    return async (dispatch) => {
        dispatch({
            type: SAMPLE.SAMPLE_UPDATE,
        });
        try {
            const results = await instance.put(`/sample/${id}`, body);
            dispatch({
                type: SAMPLE.SAMPLE_UPDATE_SUCCESS,
                payload: results.data,
            });
        } catch (error) {
            dispatch({
                type: SAMPLE.SAMPLE_UPDATE_FAILURE,
                payload: error,
            });
        }
    };
};

let deleteSample = (id) => {
    return async (dispatch) => {
        dispatch({
            type: SAMPLE.SAMPLE_DELETE,
        });
        try {
            const results = await instance.delete(`/sample/${id}`);
            dispatch({
                type: SAMPLE.SAMPLE_DELETE_SUCCESS,
                payload: results.data,
            });
        } catch (error) {
            dispatch({
                type: SAMPLE.SAMPLE_DELETE_FAILURE,
                payload: error,
            });
        }
    };
};

let getSampleBySampleShipmentId = async (sampleShipmentId) => {
    return (dispatch) => {
        dispatch({
            type: SAMPLE.SAMPLE_GET_ALL,
        });
        instance({
            method: "GET",
            url: `/sample/sampleShipment/${sampleShipmentId}`,
        })
            .then((results) => {
                dispatch({
                    type: SAMPLE.SAMPLE_GET_ALL_SUCCESS,
                    payload: results.data,
                });
            })
            .catch((error) => {
                dispatch({
                    type: SAMPLE.SAMPLE_GET_ALL_FAILURE,
                    payload: error,
                });
            });
    }
}
export { getSamplesByPatientId, createSample, editSample, deleteSample, getSampleBySampleShipmentId };
