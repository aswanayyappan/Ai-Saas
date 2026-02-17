import { api } from "../lib/axios";

export const adminAPI = {
  getDashboard: async () => {
    const response = await api.get("/admin/dashboard");
    return response.data;
  },
  getJobs: async () => {
    const response = await api.get("/admin/jobs");
    return response.data;
  },
  getServices: async () => {
    const response = await api.get("/admin/services");
    return response.data;
  },
  retryJob: async (jobId) => {
    const response = await api.post(`/admin/jobs/${jobId}/retry`);
    return response.data;
  }
};
