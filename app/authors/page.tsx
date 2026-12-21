import AuthorsList from "@/components/AuthorsList/AuthorsList";
import { api } from "@/app/api/api";
import type { User, UsersResponse } from "@/types/user";

export const dynamic = "force-dynamic";

async function getAuthors(): Promise<User[]> {
  try {
    const { data } = await api.get<UsersResponse | User[]>("/users", {
      params: { page: 1, perPage: 50 },
    });

    if (Array.isArray(data)) {
      return data;
    }

    return data.users ?? [];
  } catch {
    return [];
  }
}

export default async function AuthorsPage() {
  const authors = await getAuthors();

  return (
    <main className="surface">
      <div className="container">
        <h1>Автори</h1>
        <AuthorsList authors={authors} />
      </div>
    </main>
  );
}
