import axios, { isAxiosError } from "axios";
import type { RegisterRequest, User } from "@/types/user";
import type { ArticlesResponse } from "@/types/article";
import type { ArticleDetailsData } from "@/types/articleDetails";
const client = axios.create({
  baseURL: "/api",
  withCredentials: true,
  timeout: 15000,
});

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

  if (
    publishedAt !== undefined &&
    Number.isNaN(Date.parse(publishedAt))
  ) {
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
