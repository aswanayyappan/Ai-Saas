import { create } from "zustand";

export const useAIStore = create((set) => ({
    jobs: [],
    activeJobId: null,

    addJob: (job) => set((state) => ({ jobs: [job, ...state.jobs], activeJobId: job.id })),
    updateJobStatus: (id, status, result = null) => set((state) => ({
        jobs: state.jobs.map(j => j.id === id ? { ...j, status, result } : j)
    })),
    setActiveJob: (id) => set({ activeJobId: id }),
}));
