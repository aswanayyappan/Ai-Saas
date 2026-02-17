import { api } from "../lib/axios";

export const portfolioAPI = {
  get: async () => {
    const response = await api.get("/portfolio");
    return response.data;
  },
  getHistory: async (startupId) => {
    const response = await api.get(`/portfolio/${startupId}/history`);
    return response.data;
  }
};
