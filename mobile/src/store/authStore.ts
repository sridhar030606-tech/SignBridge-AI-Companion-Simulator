import { create } from "zustand";
import { User } from "../features/auth/types/Auth";

interface AuthState {
  isAuthenticated: boolean;
  currentUser: User | null;
  isLoading: boolean;
  setAuthenticated: (isAuthenticated: boolean) => void;
  setCurrentUser: (user: User | null) => void;
  setLoading: (isLoading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  currentUser: null,
  isLoading: true,
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  setCurrentUser: (user) => set({ currentUser: user }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ isAuthenticated: false, currentUser: null, isLoading: false }),
}));
