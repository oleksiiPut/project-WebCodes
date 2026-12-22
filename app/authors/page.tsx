import AuthorsClient from "@/components/AuthorsClient/AuthorsClient";
import { api } from "@/app/api/api";
import type { User, UsersResponse } from "@/types/user";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

const PER_PAGE = 12;

async function getAuthors(): Promise<{ users: User[]; hasMore: boolean }> {
  try {
    const { data } = await api.get<UsersResponse | User[]>("/users", {
      params: { page: 1, perPage: PER_PAGE },
    });

    if (Array.isArray(data)) {
      return {
        users: data,
        hasMore: data.length === PER_PAGE,
      };
    }

    const users = data.users ?? [];
    const hasMore =
      typeof data.totalPages === "number"
        ? 1 < data.totalPages
        : typeof data.totalUsers === "number"
          ? users.length < data.totalUsers
          : users.length === PER_PAGE;

    return { users, hasMore };
  } catch {
    return { users: [], hasMore: false };
  }
}

export default async function AuthorsPage() {
  const { users, hasMore } = await getAuthors();

  return (
    <main className="surface">
      <div className="container">
        <h1 className={styles.title}>Щоденці</h1>
        <AuthorsClient
          initialAuthors={users}
          initialHasMore={hasMore}
          perPage={PER_PAGE}
        />
      </div>
    </main>
  );
}
