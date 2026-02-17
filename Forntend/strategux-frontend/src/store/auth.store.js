import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authAPI } from "../api/auth.api";

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.login({ email, password });
          set({
            user: response.user,
            token: response.accessToken,
            isAuthenticated: true,
            isLoading: false,
          });
          localStorage.setItem("token", response.accessToken);
          return response;
        } catch (error) {
          set({ error: error.message || "Login failed", isLoading: false });
          throw error;
        }
      },

      signup: async (email, password, role) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authAPI.signup({ email, password, role });
          set({
            user: response.user,
            token: response.accessToken,
            isAuthenticated: true,
            isLoading: false,
          });
          localStorage.setItem("token", response.accessToken);
          return response;
        } catch (error) {
          set({ error: error.message || "Signup failed", isLoading: false });
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem("token");
        set({ user: null, token: null, isAuthenticated: false });
      },

      updateUser: (updates) => {
        set((state) => ({ user: { ...state.user, ...updates } }));
      },
      
      // For testing/mocking
      setAuth: (user, token) => set({ user, token, isAuthenticated: !!token }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);
