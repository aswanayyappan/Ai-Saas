import { api } from "../lib/axios";

export const analysisAPI = {
  trigger: async (type, startupId, params) => {
    const response = await api.post("/analysis/trigger", { type, startupId, ...params });
    return response.data; // Expected { jobId: string, streamUrl: string }
  },
  getResults: async (jobId) => {
    const response = await api.get(`/analysis/${jobId}`);
    return response.data;
  }
};

// Also exporting aiAPI as alias if needed or separate
export const aiAPI = {
  getJob: async (jobId) => {
      const response = await api.get(`/ai/jobs/${jobId}`);
      return response.data;
  }
};
