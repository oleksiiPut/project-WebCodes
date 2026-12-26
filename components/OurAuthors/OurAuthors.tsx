"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { User } from "@/types/user";
import AuthorCard from "@/components/AuthorCard/AuthorCard";
import css from "./OurAuthors.module.css";

interface OurAuthorsProps {
  limit?: number;
}

interface UsersResponse {
  users?: User[];
  data?: User[] | { users?: User[] };
}

function extractUsers(rawData: unknown): User[] {
  if (Array.isArray(rawData)) {
    return rawData as User[];
  }

  if (rawData && typeof rawData === "object") {
    const obj = rawData as UsersResponse;

    if (Array.isArray(obj.users)) {
      return obj.users;
    }

    if (Array.isArray(obj.data)) {
      return obj.data;
    }

    if (obj.data && !Array.isArray(obj.data) && Array.isArray(obj.data.users)) {
      return obj.data.users;
    }
  }

  return [];
}

export default function OurAuthors({ limit = 4 }: OurAuthorsProps) {
  const [authors, setAuthors] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchAuthors() {
      try {
        setIsLoading(true);
        setError(null);

        const res = await fetch(`/api/users?page=1&perPage=${limit}`);
        if (!res.ok) {
          throw new Error("Не вдалося завантажити авторів");
        }

        const rawData: unknown = await res.json();
        const items = extractUsers(rawData);

        if (isMounted) {
          setAuthors(items.slice(0, limit));
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Помилка завантаження");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void fetchAuthors();

    return () => {
      isMounted = false;
    };
  }, [limit]);

  return (
    <section className={css.section} id="our-authors">
      <div className={css.container}>
        <h2 className={css.title}>Наші Щоденці</h2>

        {isLoading && <p className={css.stateText}>Завантаження авторів...</p>}

        {!isLoading && error && <p className={css.stateText}>{error}</p>}

        {!isLoading && !error && authors.length === 0 && (
          <p className={css.stateText}>Авторів поки що немає.</p>
        )}

        {!isLoading && !error && authors.length > 0 && (
          <ul className={css.list}>
            {authors.map((author) => (
              <li key={author._id} className={css.item}>
                <AuthorCard author={author} />
              </li>
            ))}
          </ul>
        )}

        <div className={css.actionWrap}>
          <Link href="/authors" className={css.allBtn}>
            Переглянути всіх
          </Link>
        </div>
      </div>
    </section>
  );
}
