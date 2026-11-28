import { create } from "zustand";

export const useAppStore = create((set) => ({
  user: null,
  userTasks: [],
  upcomingTasks: [],
  allProjects: [], 
  allUsers: [],  
  stats: {
    totalProjects: 0,
    Mytasks: 0,
    MycompletedTasks: 0,
    totalMembers: 0,
    myProjects: 0,
  },

  setGlobalData: (data) => set((state) => ({ ...state, ...data })),

  updateUser: (userData) =>
    set((state) => ({
      user: { ...state.user, ...userData },
    })),
}));