


// export function registerUser(details) {
//   return api.post("/auth/register", details).then((response) => response.data);
// }
// export function loginUser(credentials) {
//   return api.post("/auth/login", credentials).then((response) => response.data);
// }
// export function logoutUser() {
//   return api.post("/auth/logout").then((response) => response.data);
// }
// export function getCurrentUser() {
//   return api.get("/auth/me").then((response) => response.data);
// }

import axios from "axios";
import config from "../config/config";

export const login = async (data) => {
  return await axios.post(`${config.apiUrl}/api/auth/login`, data);
};

export const register = async (data) => {
  return await axios.post(`${config.apiUrl}/api/auth/register`, data);
}

export const forgotPassword = async (data) => {
  return axios.post(`${config.apiUrl}/api/auth/forgot-password`, data)
}

export const resetPassword = async (data) => {
  return axios.post(`${config.apiUrl}/api/auth/reset-password`, data)
}