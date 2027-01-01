import api from "./api";

export const getMerchantById = async (id) => {
  const response = await api.get(`/api/users/${id}`);
  return response.data;
}

export const updateMerchantById = async (id, data) => {
  const response = await api.put(`/api/users/${id}`, data);
  return response.data;
}

export const updateProfileImage = async (image) => {
  const formData = new FormData();
  formData.append("image", image);
  const response = await api.put("/api/users/profile-image/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
}
