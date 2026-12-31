import api from "./api";

export const getMerchantById = async (id) => {
  const response = await api.get(`/api/users/${id}`);
  return response.data;
}

export const updateMerchantById = async (id, data) => {
  const response = await api.put(`/api/users/${id}`, data);
  return response.data;
}
