import axios from "axios";
import type { RegisterRequest, User } from "@/types/user";
import type { ArticlesResponse, GetArticlesParams } from "@/types/article";
import { Category } from '@/types/category';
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
