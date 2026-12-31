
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