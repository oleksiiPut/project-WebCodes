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

export interface UsersResponse {
  page: number;
  perPage: number;
  totalUsers: number;
  totalPages: number;
  users: User[];
}
export type LoginRequest = Pick<RegisterRequest, "email" | "password">;
