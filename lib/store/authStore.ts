import { create } from "zustand";
import type { User } from "@/types/user";

interface SaveOperation {
  token: symbol;
  articleId: string;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  status: "checking" | "guest" | "authenticated" | "error";
  sessionVersion: number;
  pendingSave: SaveOperation | null;
  setUser: (user: User) => void;
  clearIsAuthenticated: () => void;
  setError: () => void;
  beginSave: (articleId: string) => symbol | null;
  finishSave: (token: symbol) => void;
}

export const useAuthStore = create<AuthStore>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  status: "checking",
  sessionVersion: 0,
  pendingSave: null,
  setUser: (user) =>
    set((state) => {
      const newSession =
        state.status !== "authenticated" || state.user?._id !== user._id;
      return {
        user,
        isAuthenticated: true,
        status: "authenticated",
        ...(newSession
          ? { sessionVersion: state.sessionVersion + 1, pendingSave: null }
          : {}),
      };
    }),
  clearIsAuthenticated: () =>
    set((state) => ({
      user: null,
      isAuthenticated: false,
      status: "guest",
      sessionVersion: state.sessionVersion + 1,
      pendingSave: null,
    })),
  setError: () =>
    set((state) => ({
      status: "error",
      user: null,
      isAuthenticated: false,
      sessionVersion: state.sessionVersion + 1,
      pendingSave: null,
    })),
  beginSave: (articleId) => {
    const state = get();
    if (state.status !== "authenticated" || state.pendingSave) return null;
    const token = Symbol("save");
    set({ pendingSave: { token, articleId } });
    return token;
  },
  finishSave: (token) =>
    set((state) =>
      state.pendingSave?.token === token ? { pendingSave: null } : state,
    ),
}));
