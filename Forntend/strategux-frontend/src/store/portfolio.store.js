import { create } from "zustand";

export const usePortfolioStore = create((set) => ({
  liveData: { startups: [] },
  wsStatus: "disconnected", // 'connecting', 'connected', 'disconnected', 'error'
  lastUpdate: null,

  setLiveData: (data) => set({ liveData: data, lastUpdate: new Date() }),
  setWsStatus: (status) => set({ wsStatus: status }),
  
  updateStartup: (startupId, updates) => set((state) => {
    const startups = state.liveData.startups.map(s => 
        s.id === startupId ? { ...s, ...updates } : s
    );
    return { liveData: { ...state.liveData, startups } };
  }),
}));
