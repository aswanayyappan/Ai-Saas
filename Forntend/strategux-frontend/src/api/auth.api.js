import { api } from "../lib/axios";

export const authAPI = {
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },
  signup: async (data) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },
  logout: async () => {
    // Optional: Call backend to invalidate token
    return Promise.resolve();
  },
  getProfile: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  }
};
