import axios from "axios";
import toast from "react-hot-toast";
import { API_BASE_URL } from "../constants";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  withCredentials: true, // Support HttpOnly cookies for CSRF
  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest",
  },
});

// Request interceptor — attach token from memory
api.interceptors.request.use(
  (config) => {
    // Token retrieved from memory (not localStorage) to avoid XSS exposure
    const token = window.__iqToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor — centralized error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;
    const url = error.config?.url || "";
    const isLoginRequest = url.includes("/auth/login/");

    if (status === 401 && !isLoginRequest) {
      // Session expired
      window.dispatchEvent(new Event("iq:session-expired"));
      toast.error("Session expired. Please log in again.");
    } else if (status === 403) {
      toast.error("You do not have permission to perform this action.");
    } else if (status === 429) {
      toast.error("Too many requests. Please try again later.");
    } else if (status >= 500) {
      toast.error("Something went wrong. Please try again.");
    } else if (message && !isLoginRequest) {
      toast.error(message);
    } else if (!error.response) {
      // Network error — do not expose technical details
      toast.error("Network error. Please check your connection.");
    }

    return Promise.reject(error);
  },
);

export default api;
