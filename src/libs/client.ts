import axios from "axios";

export const ENDPOINT =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim() ||
  `${window.location.origin}/api`;

export const SOCKET_SERVER =
  (import.meta.env.VITE_SOCKET_API_URL as string | undefined)?.trim() ||
  (() => {
    try {
      const apiUrl = new URL(ENDPOINT, window.location.origin);
      return apiUrl.pathname.endsWith("/api")
        ? apiUrl.href.replace(/\/api\/?$/, "")
        : apiUrl.origin;
    } catch {
      return window.location.origin;
    }
  })();

const apiClient = axios.create({
  baseURL: ENDPOINT,
  headers: {
    "Content-type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (config.url === "/file/upload") {
    config.headers["Content-Type"] = "multipart/form-data";
  }
  return config;
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.request.use((config) => {
  if (config.method === "post" || config.method === "put") {
    config.data = JSON.stringify(config.data);
  }
  return config;
});

export default apiClient;
