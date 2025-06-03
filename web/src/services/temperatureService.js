import { instance } from "../axios";

export const getTemperatures = async () => {
  const response = await instance.get(`/temperatures`);
  return response.data;
};