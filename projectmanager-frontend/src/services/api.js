import axios from "axios";

// ✅ Base Axios setup
const api = axios.create({
  baseURL: "http://localhost:5062/api", // backend URL
});

// ✅ Automatically attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
