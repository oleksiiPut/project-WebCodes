import axios from "axios";
import type { RegisterRequest, User } from "@/types/user";
import type { ArticlesResponse } from "@/types/article";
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