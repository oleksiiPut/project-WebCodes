import type { QueryClient, QueryKey } from "@tanstack/react-query";

const PRIVATE_ROOT_KEYS = new Set(["savedArticles"]);
const PRIVATE_HABBIT_SOURCES = new Set(["saved", "my", "history"]);

let activeQueryClient: QueryClient | null = null;

export function registerQueryClient(client: QueryClient): void {
  activeQueryClient = client;
}

export function unregisterQueryClient(client: QueryClient): void {
  if (activeQueryClient === client) {
    activeQueryClient = null;
  }
}

export function isPrivateQueryKey(queryKey: QueryKey): boolean {
  const first = queryKey[0];
  if (typeof first !== "string") return false;

  if (PRIVATE_ROOT_KEYS.has(first)) {
    return true;
  }

  return PRIVATE_HABBIT_SOURCES.has(first);
}

export async function clearPrivateQueries(
  client: QueryClient | null = activeQueryClient,
): Promise<void> {
  if (!client) return;

  const predicate = ({ queryKey }: { queryKey: QueryKey }) =>
    isPrivateQueryKey(queryKey);

  await client.cancelQueries({ predicate });
  client.removeQueries({ predicate });
}
