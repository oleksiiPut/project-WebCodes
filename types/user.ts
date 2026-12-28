export interface User {
  _id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  savedArticles?: string[];
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export type LoginRequest = Pick<RegisterRequest, "email" | "password">;
