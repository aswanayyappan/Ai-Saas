// Re-export specific analysis functions if separated
import { analysisAPI } from "./analysis.api";
export const aiAPI = analysisAPI; 
// Actually I defined aiAPI inside analysis.api.js to avoid circular deps or confusion
// But `AiStreamBox.jsx` imported `aiAPI` from `ai.api`. I should create this file to be safe.

import { api } from "../lib/axios";

export const getJobStatus = async (jobId) => {
    const response = await api.get(`/ai/jobs/${jobId}/status`);
    return response.data;
};
