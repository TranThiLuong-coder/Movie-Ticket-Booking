import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:5000/api" });

// Tự gắn JWT vào mọi request (token nằm ở localStorage hoặc sessionStorage)
api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;