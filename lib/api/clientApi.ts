import type { ArticlesResponse, GetArticlesParams } from "@/types/article";
import { Category } from '@/types/category';
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { LoginRequest, RegisterRequest, User } from '@/types/user';
import { useAuthStore } from '@/lib/store/authStore';
import { refreshSession } from './authApi';

export {
  refreshSession,
  logout,
  type RefreshSessionResult,
  type LogoutResult,
  type SessionExpiredReason,
  type RefreshOptions
} from './authApi';

const client = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 15000
});

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

function clearIsAuthenticated(): void {
  const state = useAuthStore.getState() as {
    clearIsAuthenticated?: () => void;
    clearAuth?: () => void;
    setUser?: (user: User | null) => void;
  };

  if (typeof state.clearIsAuthenticated === 'function') {
    state.clearIsAuthenticated();
    return;
  }

  if (typeof state.clearAuth === 'function') {
    state.clearAuth();
    return;
  }

  state.setUser?.(null);
}

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const url = original?.url ?? '';
    const isAuthEndpoint =
      url.includes('/auth/session') ||
      url.includes('/auth/logout') ||
      url.includes('/auth/login') ||
      url.includes('/auth/register');

    if (error.response?.status === 401) {
      if (!original || isAuthEndpoint) {
        return Promise.reject(error);
      }

      if (original._retry) {
        clearIsAuthenticated();
        return Promise.reject(error);
      }

      original._retry = true;
      const session = await refreshSession();

      if (session.authenticated) {
        try {
          return await client(original);
        } catch (retryError) {
          const retryAxiosError = retryError as AxiosError;
          if (retryAxiosError.response?.status === 401) {
            clearIsAuthenticated();
          }
          return Promise.reject(retryError);
        }
      }

      clearIsAuthenticated();
    }

    return Promise.reject(error);
  }
);

export async function getMe(signal?: AbortSignal) {
  const { data } = await client.get<User>('/auth/me', { signal });
  return data;
}

export async function register(payload: RegisterRequest) {
  const { data } = await client.post<User>('/auth/register', payload);
  return data;
}

export async function login(payload: LoginRequest) {
  const { data } = await client.post<User>('/auth/login', payload);
  return data;
}

export async function getSavedArticles(page = 1, perPage = 6) {
  const { data } = await client.get<ArticlesResponse>('/users/me/saved', {
    params: { page, perPage }
  });
  return data;
}

export async function getAuthorProfile(authorId: string, page: number) {
  const { data } = await client.get(`/users/${authorId}`, {
    params: { page }
  });

  return data;
}

export async function getPopularArticles(perPage = 3) {
  const { data } = await client.get<ArticlesResponse>("/articles", {
    params: {
      page: 1,
      perPage,
      type: "popular",
    },
  });
  return data;
}
  //#7
  export const getCategories = async (signal?: AbortSignal): Promise<Category[]> => {
  const { data } = await client.get<Category[]>('/categories', { signal });
  return data;
};

export const getArticles = async (
  params: GetArticlesParams,
  signal?: AbortSignal
): Promise<ArticlesResponse> => {
  const { data } = await client.get<ArticlesResponse>('/articles', {
    params,
    signal,
  });
  return data;
};
//#7

