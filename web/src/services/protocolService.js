import { instance } from "../axios";

export const createProtocol = async (body) => {
  const response = await instance.post(`/protocol`, body);
  return response.data;
};

export const deleteProtocol = async (id) => {
  const response = await instance.delete(`/protocol/${id}`);
  return response.data;
}

export const addCenterToProtocol = async (protocolId, centerId) => {
  const response = await instance.post(`/protocol/${protocolId}/centers/${centerId}`);
  return response.data;
}