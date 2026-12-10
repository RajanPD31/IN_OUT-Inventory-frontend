import axios from "axios";

export const AUTH_EXPIRED_EVENT = "auth:expired";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  withCredentials: true,
  timeout: 15000,
  headers: {
    // Required by the backend's CSRF check on POST, PUT and DELETE.
    "X-Requested-With": "XMLHttpRequest",
  },
});

// A 401 from a write means the admin session ended (expired, password
// rotated, cookie cleared). Auth endpoints handle their own 401s.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? "";
    if (error.response?.status === 401 && !url.includes("/api/auth/")) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = "Something went wrong") => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === "ECONNABORTED") return "The request timed out, please try again";
  if (error?.request && !error.response) return "Cannot reach the server. Is the backend running?";
  return fallback;
};

export const getFieldErrors = (error) => error?.response?.data?.errors ?? {};

export default api;
