"use client";

import { useState } from "react";
import AuthorsList from "@/components/AuthorsList/AuthorsList";
import { api } from "@/app/api/api";
import type { User, UsersResponse } from "@/types/user";

interface AuthorsClientProps {
  initialAuthors: User[];
  initialHasMore: boolean;
  perPage?: number;
}

export default function AuthorsClient({
  initialAuthors,
  initialHasMore,
  perPage = 12,
}: AuthorsClientProps) {
  const [authors, setAuthors] = useState<User[]>(initialAuthors);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleLoadMore() {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    setErrorMessage(null);

    try {
      const nextPage = page + 1;
      const { data } = await api.get<UsersResponse | User[]>("/users", {
        params: { page: nextPage, perPage },
      });

      const nextUsers = Array.isArray(data) ? data : (data.users ?? []);

      setAuthors((prev) => {
        const existingIds = new Set(prev.map((item) => item._id));
        const uniqueNext = nextUsers.filter(
          (item) => !existingIds.has(item._id),
        );
        return [...prev, ...uniqueNext];
      });

      setPage(nextPage);

      if (Array.isArray(data)) {
        setHasMore(nextUsers.length === perPage);
      } else if (typeof data.totalPages === "number") {
        setHasMore(nextPage < data.totalPages);
      } else if (typeof data.totalUsers === "number") {
        setHasMore(nextPage * perPage < data.totalUsers);
      } else {
        setHasMore(nextUsers.length === perPage);
      }
    } catch {
      setErrorMessage("Не вдалося завантажити ще авторів. Спробуйте ще раз.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <>
      <AuthorsList
        authors={authors}
        onLoadMore={handleLoadMore}
        hasMore={hasMore}
        isLoadingMore={isLoadingMore}
      />
      {errorMessage && <p role="alert">{errorMessage}</p>}
    </>
  );
}
