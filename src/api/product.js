import axios from "axios";
import config from "../config/config";

export const getProducts = async ({ limit=10,category,sort={"price": 1},offset,brands,name,min,max,createdBy, } = {}) => {
  const categoryParam = Array.isArray(category)
    ? category.length === 1 ? category[0] : category.length ? category : undefined
    : category || undefined;
  const response=await axios.get(`${config.apiUrl}/api/products`, {
    params: {
      limit,
      category: categoryParam,
      sort:sort||undefined,
      offset:offset||undefined,
      brands:brands||undefined,
      name:name||undefined,
      min:min ?? undefined,
      max:max ?? undefined,
      createdBy:createdBy||undefined,
    }
  });
  return response.data;
};
export const getProductsBrands = async () => {
  return axios.get(`${config.apiUrl}/api/products/brands`);
};

export const getProductById = async (id) => {
  const response = await axios.get(`${config.apiUrl}/api/products/${id}`)
  return response.data
}
export const getProductCategory=async () => {
  return axios.get(`${config.apiUrl}/api/products/categories`);
}
