import { instance } from "../axios";

export const createSampleShipmentOrder = async (body) => {
  const response = await instance.post(`/sampleshipmentorder`, body);
  return response.data;
};


export const getSampleShipmentOrderById = async (id) => {
    const response = await instance.get(`/sampleshipmentorder/${id}`);
    return response.data;
    }
