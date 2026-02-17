import axios from "axios";
import { useNotificationStore } from "../store/notification.store";

// Create axios instance
export const api = axios.create({
  baseURL: "http://localhost:3000/api", // API Gateway with /api prefix
  headers: {
    "Content-Type": "application/json",
  },
});

// Add a request interceptor to add the auth token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    // Reset backend down status on successful response
    useNotificationStore.getState().setBackendDown(false);
    return response;
  },
  (error) => {
    const { setBackendDown, addAlert } = useNotificationStore.getState();

    // 1. Handle Connectivity / Network Error (Backend Down)
    if (!error.response && error.request) {
      setBackendDown(true);
    } 
    
    // 2. Handle Server Errors (500+)
    else if (error.response?.status >= 500) {
      addAlert({
        type: 'error',
        message: "Internal Server Error. Our team has been notified.",
        temporal: true
      });
    }

    // 3. Handle Unauthorized (401)
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);
