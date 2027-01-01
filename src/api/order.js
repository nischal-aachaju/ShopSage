import api from "./api"

export const createOrder = async (order) => {
  const response = await api.post("/api/orders", order)
  return response.data
}
