import api from "./api";

export const getMerchantById = async (id) => {
  const response = await api.get(`/api/users/${id}`);
  return response.data;
}