import type { ArticlesResponse, GetArticlesParams } from "@/types/article";
import { Category } from "@/types/category";
import type {
  AuthorProfileResponse,
  LoginRequest,
  RegisterRequest,
  User,
  UsersResponse,
} from "@/types/user";
import axios, {
  AxiosError,
  isAxiosError,
  type InternalAxiosRequestConfig,
  type AxiosRequestConfig,
} from "axios";
import type { ArticleDetailsData } from "@/types/articleDetails";
import { useAuthStore } from "@/lib/store/authStore";
import { clearPrivateQueries } from "@/lib/query/privateCache";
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

type BookmarkConfig = AxiosRequestConfig & { sessionVersion: number };
type RetryConfig = InternalAxiosRequestConfig & {
  _retry?: boolean;
  sessionVersion?: number;
};

function isCurrentRequest(config?: RetryConfig): boolean {
  return config?.sessionVersion === undefined ||
    config.sessionVersion === useAuthStore.getState().sessionVersion;
}

function clearIsAuthenticated(): void {
  void clearPrivateQueries();

  const state = useAuthStore.getState() as {
    clearIsAuthenticated?: () => void;
    clearAuth?: () => void;
    setUser?: (user: User | null) => void;
  };

  if (typeof state.clearIsAuthenticated === "function") {
    state.clearIsAuthenticated();
    return;
  }

  if (typeof state.clearAuth === "function") {
    state.clearAuth();
    return;
  }

  state.setUser?.(null);
}

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const url = original?.url ?? "";
    const isAuthEndpoint =
      url.includes("/auth/session") ||
      url.includes("/auth/logout") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register");

    if (error.response?.status === 401) {
      if (!original || isAuthEndpoint || !isCurrentRequest(original)) {
        return Promise.reject(error);
      }

      if (original._retry) {
        clearIsAuthenticated();
        return Promise.reject(error);
      }

      original._retry = true;
      const session = await refreshSession();
      if (!isCurrentRequest(original)) return Promise.reject(error);

      if (session.authenticated) {
        try {
          return await client(original);
        } catch (retryError) {
          const retryAxiosError = retryError as AxiosError;
          if (retryAxiosError.response?.status === 401 && isCurrentRequest(original)) {
            clearIsAuthenticated();
          }
          return Promise.reject(retryError);
        }
      }

      clearIsAuthenticated();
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

export async function login(payload: LoginRequest) {
  const { data } = await client.post<User>("/auth/login", payload);
  return data;
}

export async function getSavedArticles(
  page = 1,
  perPage = 6,
  signal?: AbortSignal,
) {
  const { data } = await client.get<ArticlesResponse>("/users/me/saved", {
    params: { page, perPage },
    signal,
  });
  return data;
}

export async function getAuthorProfile(
  authorId: string,
  page = 1,
  perPage = 6,
  signal?: AbortSignal,
): Promise<AuthorProfileResponse> {
  const { data } = await client.get<AuthorProfileResponse>(
    `/users/${encodeURIComponent(authorId)}`,
    { params: { page, perPage }, signal },
  );
  return data;
}

interface SavedArticlesResponse {
  savedArticles: string[];
}

export async function addSavedArticle(
  articleId: string,
  sessionVersion = useAuthStore.getState().sessionVersion,
) {
  const config: BookmarkConfig = { sessionVersion };
  const { data } = await client.post<SavedArticlesResponse>(
    `/users/me/saved/${encodeURIComponent(articleId)}`,
    undefined,
    config,
  );
  return data;
}

export async function removeSavedArticle(
  articleId: string,
  sessionVersion = useAuthStore.getState().sessionVersion,
) {
  const config: BookmarkConfig = { sessionVersion };
  const { data } = await client.delete<SavedArticlesResponse>(
    `/users/me/saved/${encodeURIComponent(articleId)}`,
    config,
  );
  return data;
}

export class ArticleApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = "ArticleApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseArticle(response: unknown): ArticleDetailsData {
  const rawArticle = isRecord(response) ? response : undefined;
  if (
    !isRecord(rawArticle) ||
    typeof rawArticle._id !== "string" ||
    typeof rawArticle.title !== "string" ||
    typeof rawArticle.article !== "string"
  ) {
    throw new ArticleApiError("Невідомий формат відповіді статті", 502);
  }

  const owner = isRecord(rawArticle.ownerId) ? rawArticle.ownerId : undefined;
  const author = typeof owner?.name === "string" ? owner.name : undefined;
  const category = isRecord(rawArticle.category)
    ? rawArticle.category
    : undefined;
  const imageUrl =
    typeof rawArticle.img === "string" && rawArticle.img.length > 0
      ? rawArticle.img
      : undefined;
  const publishedAt =
    typeof rawArticle.date === "string"
      ? rawArticle.date
      : typeof rawArticle.createdAt === "string"
        ? rawArticle.createdAt
        : undefined;

  if (publishedAt !== undefined && Number.isNaN(Date.parse(publishedAt))) {
    throw new ArticleApiError("Некоректна дата статті", 502);
  }

  return {
    _id: rawArticle._id,
    title: rawArticle.title,
    content: rawArticle.article,
    author,
    imageUrl,
    publishedAt,
    category: typeof category?.name === "string" ? category.name : undefined,
  };
}

export async function getArticleById(
  articleId: string,
  signal?: AbortSignal,
): Promise<ArticleDetailsData> {
  try {
    const { data } = await client.get<unknown>(
      `/articles/${encodeURIComponent(articleId)}`,
      { signal },
    );
    return parseArticle(data);
  } catch (error) {
    if (error instanceof ArticleApiError) {
      throw error;
    }

    const status = isAxiosError(error) ? error.response?.status : undefined;
    throw new ArticleApiError(
      status === 400 || status === 404
        ? "Статтю не знайдено"
        : "Не вдалося завантажити статтю",
      status,
    );
  }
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
export const getCategories = async (
  signal?: AbortSignal,
): Promise<Category[]> => {
  const { data } = await client.get<Category[]>("/categories", { signal });
  return data;
};

export const getArticles = async (
  params: GetArticlesParams,
  signal?: AbortSignal,
): Promise<ArticlesResponse> => {
  const { data } = await client.get<ArticlesResponse>("/articles", {
    params,
    signal,
  });
  return data;
};

export const getOwnArticles = async (
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<ArticlesResponse> => {
  const { data } = await client.get<ArticlesResponse>("/users/me/articles", {
    params: { page, perPage },
    signal,
  });
  return data;
};

export async function createArticle(payload: FormData): Promise<string | null> {
  const { data } = await client.post("/articles", payload, { timeout: 35000 });
  // The article itself contains an "article" text field, so only consider
  // objects when extracting an ID from wrapped or unwrapped responses.
  for (const candidate of [
    data?.data?.article,
    data?.article,
    data?.data,
    data,
  ]) {
    if (!candidate || typeof candidate !== "object") continue;
    const id = candidate._id ?? candidate.id ?? candidate.articleId;
    if (typeof id === "string" && id.trim()) return id;
  }
  return null;
}

export async function getAuthors(
  page = 1,
  perPage = 6,
  signal?: AbortSignal,
): Promise<UsersResponse> {
  const { data } = await client.get<UsersResponse>("/users", {
    params: { page, perPage },
    signal,
  });
  return data;
}

export async function getRecommendedArticles(articleId: string, perPage = 3) {
  const { data } = await client.get<ArticlesResponse>("/articles/recommended", {
    params: {
      page: 1,
      perPage,
      articleId,
    },
  });
  return data;
}
