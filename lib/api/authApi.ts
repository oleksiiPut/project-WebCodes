export type SessionExpiredReason =
  | "missing_session"
  | "expired"
  | "upstream_error"
  | "network_error"
  | "unknown";

export type RefreshSessionResult =
  | { authenticated: true; message?: string }
  | { authenticated: false; reason: SessionExpiredReason; status?: number };

export interface LogoutResult {
  ok: boolean;
  status: number;
  fallbackCleared: boolean;
  message?: string;
}

export interface RefreshOptions {
  force?: boolean;
}

interface SessionPayload {
  authenticated?: boolean;
  message?: string;
  reason?: unknown;
}

interface LogoutPayload {
  message?: string;
  fallbackCleared?: boolean;
}

let inflightRefresh: Promise<RefreshSessionResult> | null = null;

function mapExpiredReason(raw: unknown): SessionExpiredReason {
  if (
    raw === "missing_session" ||
    raw === "expired" ||
    raw === "upstream_error" ||
    raw === "network_error"
  ) {
    return raw;
  }
  return "unknown";
}

async function safeParseJson<T>(res: Response): Promise<T | null> {
  if (res.status === 204 || res.status === 205) {
    return null;
  }
  const contentType = res.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    return null;
  }
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function executeRefreshSession(): Promise<RefreshSessionResult> {
  try {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    const payload = await safeParseJson<SessionPayload>(res);

    if (res.ok && payload?.authenticated !== false) {
      return {
        authenticated: true,
        message: payload?.message ?? "Session refreshed",
      };
    }

    return {
      authenticated: false,
      reason:
        res.status === 401 || res.status === 403
          ? "expired"
          : mapExpiredReason(payload?.reason),
      status: res.status,
    };
  } catch {
    return { authenticated: false, reason: "network_error" };
  }
}

export function refreshSession(
  options: RefreshOptions = {},
): Promise<RefreshSessionResult> {
  if (options.force) {
    inflightRefresh = null;
  }

  if (!inflightRefresh) {
    inflightRefresh = executeRefreshSession().finally(() => {
      inflightRefresh = null;
    });
  }

  return inflightRefresh;
}

export async function logout(): Promise<LogoutResult> {
  try {
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });

    const payload = await safeParseJson<LogoutPayload>(res);

    if (res.status === 204 || res.ok) {
      return {
        ok: true,
        status: res.status,
        fallbackCleared: Boolean(payload?.fallbackCleared),
        message: payload?.message,
      };
    }

    return {
      ok: false,
      status: res.status,
      fallbackCleared: true,
      message: payload?.message ?? "Сесію завершено локально",
    };
  } catch {
    return {
      ok: false,
      status: 0,
      fallbackCleared: true,
      message: "Помилка мережі; локальну сесію очищено",
    };
  }
}

export const authApi = {
  refreshSession,
  logout,
};
