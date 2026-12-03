import { get } from "../../utils/request";

export const getDashboard = async (period) => {
  const result = await get(`/admin/dashboard?period=${period}`);
  return result;
};

export const getDeliveryDashboard = async (period, page = 1) => {
  const result = await get(
    `/admin/dashboard/delivery?period=${period}&page=${page}&limit=5`,
  );

  return result;
};
