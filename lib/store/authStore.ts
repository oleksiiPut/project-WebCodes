import { create } from "zustand";
import type { User } from "@/types/user";
interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  status: "checking" | "guest" | "authenticated" | "error";
  setUser: (user: User) => void;
  clearIsAuthenticated: () => void;
  setError: () => void;
}
export const useAuthStore = create<AuthStore>()((set) => ({
  user: null,
  isAuthenticated: false,
  status: "checking",
  setUser: (user) =>
    set({ user, isAuthenticated: true, status: "authenticated" }),
  clearIsAuthenticated: () =>
    set({ user: null, isAuthenticated: false, status: "guest" }),
  setError: () => set({ status: "error", user: null, isAuthenticated: false }),
}));
