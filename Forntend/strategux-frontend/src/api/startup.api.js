import { api } from "../lib/axios";

/**
 * Startup API Module
 * Endpoints: /api/startup/*
 */

export const startupAPI = {
  /**
   * Get startup by ID
   * GET /api/startup/:id
   */
  getById: async (id) => {
    const response = await api.get(`/api/startup/${id}`);
    return response.data;
  },

  /**
   * Get all startups (with optional filters)
   * GET /api/startup
   */
  getAll: async (filters = {}) => {
    const response = await api.get("/api/startup", { params: filters });
    return response.data;
  },

  /**
   * Create new startup
   * POST /api/startup
   */
  create: async (data) => {
    const response = await api.post("/api/startup", data);
    return response.data;
  },

  /**
   * Update startup
   * PUT /api/startup/:id
   */
  update: async (id, data) => {
    const response = await api.put(`/api/startup/${id}`, data);
    return response.data;
  },

  /**
   * Delete startup
   * DELETE /api/startup/:id
   */
  delete: async (id) => {
    const response = await api.delete(`/api/startup/${id}`);
    return response.data;
  },
};
