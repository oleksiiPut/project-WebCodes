export interface User {
  _id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  //#7
  articlesAmount?: number;
  savedArticles?: string[];
  //#7
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export type LoginRequest = Pick<RegisterRequest, "email" | "password">;
