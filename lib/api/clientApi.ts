import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { RegisterRequest, User } from "@/types/user";
import type { ArticlesResponse } from "@/types/article";
import { refreshSession } from "./authApi";

export {
  refreshSession,
  logout,
  type RefreshSessionResult,
  type LogoutResult,
  type SessionExpiredReason,
  type RefreshOptions,
} from "./authApi";

const client = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 15000,
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const url = original?.url ?? "";
    const isAuthEndpoint =
      url.includes("/auth/session") || url.includes("/auth/logout");

    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isAuthEndpoint
    ) {
      original._retry = true;
      const session = await refreshSession();
      if (session.authenticated) {
        return client(original);
      }
    }

    return Promise.reject(error);
  },
);

export async function getMe(signal?: AbortSignal) {
  const { data } = await client.get<User>("/auth/me", { signal });
  return data;
}

export async function register(payload: RegisterRequest) {
  const { data } = await client.post<User>("/auth/register", payload);
  return data;
}

export async function getSavedArticles(page = 1, perPage = 6) {
  const { data } = await client.get<ArticlesResponse>("/users/me/saved", {
    params: { page, perPage },
  });
  return data;
}
