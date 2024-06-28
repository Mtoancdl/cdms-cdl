import { instance } from "../axios";

export const getHttpRequests = async ({ page, pageSize, startDate, endDate, userId } = {}) => {
  const params = new URLSearchParams({
    ...(page && { page }),
    ...(pageSize && { pageSize }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
    ...(userId && { userId }),
  }).toString();

  const response = await instance.get(`audit/logs?${params}`);
  console.log('data', response.data);
  return response.data;
};

export const getAuditLogs = async (tableName) => {
  const response = await instance.get(`audit/audit-logs/${tableName}`);
  console.log('data', response.data);
  return response.data;
}