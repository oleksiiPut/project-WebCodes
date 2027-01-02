"use client";

import { useEffect, type ReactNode } from "react";
import { isAxiosError } from "axios";
import { getMe } from "@/lib/api/clientApi";
import { clearPrivateQueries } from "@/lib/query/privateCache";
import { useAuthStore } from "@/lib/store/authStore";

export default function AuthProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const controller = new AbortController();

    async function init() {
      try {
        const user = await getMe(controller.signal);
        if (
          !controller.signal.aborted &&
          useAuthStore.getState().status === "checking"
        ) {
          useAuthStore.getState().setUser(user);
        }
      } catch (error) {
        const store = useAuthStore.getState();
        if (
          controller.signal.aborted ||
          (isAxiosError(error) && error.code === "ERR_CANCELED") ||
          store.status !== "checking"
        ) {
          return;
        }
        if (
          isAxiosError(error) &&
          [401, 403].includes(error.response?.status ?? 0)
        ) {
          await clearPrivateQueries();
          if (
            !controller.signal.aborted &&
            useAuthStore.getState().status === "checking"
          ) {
            store.clearIsAuthenticated();
          }
        } else {
          store.setError();
        }
      }
    }

    void init();
    return () => controller.abort();
  }, []);

  return <>{children}</>;
}
