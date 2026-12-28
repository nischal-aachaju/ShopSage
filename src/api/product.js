import axios from "axios";
import config from "../config/config";

export const getProducts = async () => {
  return axios.get(`${config.apiUrl}/api/products`);
}
export const getProductsBrands = async () => {
  return axios.get(`${config.apiUrl}/api/products/brands`);
};

export const getProductById = async (id) => {
  return axios.get(`${config.apiUrl}/api/products/${id}`);
}
export const getProductCategory=async () => {
  return axios.get(`${config.apiUrl}/api/products/categories`);
}
