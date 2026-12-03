import { get } from "../../utils/request";

export const getDashboard = async (period) => {
  const result = await get(`/admin/dashboard?period=${period}`);
  return result;
};
