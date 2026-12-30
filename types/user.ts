import type { Article } from './article';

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

export interface AuthorProfileReaponse {
  user: {
    _id: string;
    name: string;
    avatarUrl: string | null;
  };
  articles: Article[];
  totalArticles: number;
  totalPages: number;
}

export interface PublicAuthor {
  _id: string;
  name: string;
  avatarUrl: string;
  articlesAmount: number;
}

export interface UsersResponse {
  page: number;
  perPage: number;
  totalUsers: number;
  totalPages: number;
  users: PublicAuthor[];
}

export type LoginRequest = Pick<RegisterRequest, 'email' | 'password'>;