// src/api/axios.js
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  // Do NOT set a default Content-Type — axios sets it automatically:
  //   plain objects  →  application/json
  //   FormData       →  multipart/form-data; boundary=<auto>
  // A hard-coded default breaks multipart uploads (no boundary).
});

api.interceptors.request.use((config) => {
  // Prepend /api to all relative paths so every call routes correctly
  // whether hitting the backend directly or via the Vite dev proxy.
  if (config.url && !config.url.startsWith("/api") && !config.url.startsWith("http")) {
    config.url = "/api" + config.url;
  }
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRequest = error.config?.url?.includes("/auth/");
      if (!isAuthRequest) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
