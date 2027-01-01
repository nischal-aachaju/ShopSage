import api from "./api"

export const createOrder = async (order) => {
  const response = await api.post("/api/orders", order)
  return response.data
}

export const payOrderViaCash = async (orderId) => {
  const response = await api.put(`/api/orders/${orderId}/payment/cash`)
  return response.data
}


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
