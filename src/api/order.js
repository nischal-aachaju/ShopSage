import api from "./api";


export const getMyOrders = async () => {
  const response = await api.get("/api/orders/user");
  const payload = response.data;
  console.log(payload);
  
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.orders)) return payload.orders;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.orders)) return payload.data.orders;
  return [];
};
