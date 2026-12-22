import axios from "axios";
import { getSession } from "./session";
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "/api" });
api.interceptors.request.use(config => {
  const token = getSession()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(r => r, error => {
  if (error.response?.status === 401 && getSession()) window.dispatchEvent(new Event("qd-logout"));
  return Promise.reject(error);
});
export const errorText = e => e.response?.data?.message || "Cannot reach the server. Is the backend running?";
export const money = n => `₹${Number(n).toLocaleString("en-IN")}`;
export const label = status => status.charAt(0) + status.slice(1).toLowerCase().replaceAll("_", " ");
export default api;
