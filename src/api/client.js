import axios from "axios";
import toast from "react-hot-toast";

export const AUTH_EXPIRED_EVENT = "auth:expired";

// Always call the API on this site's own origin: Vite proxies /api in
// development and netlify.toml proxies it in production. Calling the backend
// on another domain would make the admin cookie cross-site, which browsers
// do not send, so every write would fail with 401. VITE_API_URL is therefore
// deliberately not used.
const api = axios.create({
  baseURL: "",
  withCredentials: true,
  timeout: 30000,
  headers: {
    // Required by the backend's CSRF check on POST, PUT and DELETE.
    "X-Requested-With": "XMLHttpRequest",
  },
});

// The free Render backend sleeps when idle and takes up to a minute to wake;
// meanwhile the Netlify proxy answers 502/503/504 or the request times out.
// Reads (GET) are safe to repeat, so they are retried on these delays (about
// a minute in total) with a "waking up" notice. Writes are never retried.
const RETRY_DELAYS_MS = [2000, 3000, 5000, 8000, 10000, 15000, 20000];
const WAKING_TOAST_ID = "server-waking";

const isServerWaking = (error) =>
  !error.response ? error.code !== "ERR_CANCELED" : [502, 503, 504].includes(error.response.status);

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new axios.CanceledError());
    });
  });

// "Retry-After" is in seconds; turn it into a short human phrase.
const retryPhrase = (headerValue) => {
  const seconds = Number(headerValue);
  if (!Number.isFinite(seconds) || seconds <= 0) return "in a few minutes";
  if (seconds < 60) return `in ${Math.ceil(seconds)} seconds`;
  const minutes = Math.ceil(seconds / 60);
  return `in ${minutes} minute${minutes === 1 ? "" : "s"}`;
};

api.interceptors.response.use(
  (response) => {
    toast.dismiss(WAKING_TOAST_ID);
    return response;
  },
  async (error) => {
    const config = error.config;
    const url = config?.url ?? "";
    const status = error.response?.status;

    if (config && (config.method ?? "get").toLowerCase() === "get" && isServerWaking(error)) {
      const attempt = config.__retryAttempt ?? 0;
      if (attempt < RETRY_DELAYS_MS.length) {
        toast.loading("Waking up the server… the first visit after a quiet period can take up to a minute.", {
          id: WAKING_TOAST_ID,
        });
        await sleep(RETRY_DELAYS_MS[attempt], config.signal);
        return api({ ...config, __retryAttempt: attempt + 1 });
      }
      toast.dismiss(WAKING_TOAST_ID);
    }

    // A 401 from a write means the admin session ended (expired, password
    // rotated, cookie cleared). Auth endpoints handle their own 401s.
    if (status === 401 && !url.includes("/api/auth/")) {
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT, { detail: error.response.data?.message }));
    }

    // Rate limited: one shared toast, however many requests were refused.
    if (status === 429 && !url.includes("/api/auth/login")) {
      toast.error(`Too many requests to the server. Please try again ${retryPhrase(error.response.headers?.["retry-after"])}.`, {
        id: "rate-limited",
        duration: 6000,
      });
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
