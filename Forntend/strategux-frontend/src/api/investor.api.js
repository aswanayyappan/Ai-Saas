import { api } from "../lib/axios";

export const investorAPI = {
  getDashboard: async () => {
    const response = await api.get("/investor/dashboard");
    return response.data;
  },
  getMatches: async () => {
    const response = await api.get("/investor/matches");
    return response.data;
  },
  triggerWhyInvest: async (startupId) => {
    const response = await api.post(`/investor/analyze/why-invest/${startupId}`);
    return response.data;
  },
  triggerROISimulator: async (data) => {
    const response = await api.post("/investor/analyze/roi", data);
    return response.data;
  }
};
