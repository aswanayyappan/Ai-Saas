import { create } from "zustand";

export const useUIStore = create((set) => ({
  sidebarOpen: false,
  activeModal: null, // 'upgrade', 'alert', etc.
  theme: "light",
  
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
  
  openModal: (modalName) => set({ activeModal: modalName }),
  closeModal: () => set({ activeModal: null }),
  
  setTheme: (theme) => set({ theme }),
}));
