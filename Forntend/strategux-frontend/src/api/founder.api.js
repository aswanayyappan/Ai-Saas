import { api } from "../lib/axios";

export const founderAPI = {
  getDashboard: async () => {
    const response = await api.get("/founder/dashboard");
    return response.data;
  },
  getStartups: async () => {
    const response = await api.get("/founder/startups");
    return response.data;
  },
  createStartup: async (data) => {
    const response = await api.post("/founder/startups", data);
    return response.data;
  }
};
