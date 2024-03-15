import { instance } from "../axios";

export const createProtocol = async (body) => {
  const response = await instance.post(`/protocol`, body);
  return response.data;
};