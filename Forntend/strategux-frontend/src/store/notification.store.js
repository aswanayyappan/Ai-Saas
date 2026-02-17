import { create } from "zustand";

export const useNotificationStore = create((set) => ({
  alerts: [], // List of active alerts: { id: string, type: 'error'|'warning'|'info', message: string, temporal: boolean }
  isBackendDown: false,

  setBackendDown: (isDown) => set({ isBackendDown: isDown }),

  addAlert: (alert) => set((state) => ({
    alerts: [...state.alerts, { ...alert, id: Math.random().toString(36).substring(7) }]
  })),

  removeAlert: (id) => set((state) => ({
    alerts: state.alerts.filter((a) => a.id !== id)
  })),

  clearAllAlerts: () => set({ alerts: [] }),
}));
