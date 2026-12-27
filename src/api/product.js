import axios from "axios";
import config from "../config/config";

export const getProductsBrands = async () => {
  return axios.get(`${config.apiUrl}/api/products/brands`);
};
