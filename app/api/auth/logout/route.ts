import { NextRequest, NextResponse } from "next/server";

const DEFAULT_COOKIE_NAMES = ["accessToken", "refreshToken", "sessionId"];

function reply(body: unknown, status: number, upstreamList: Response[] = []) {
  const res = NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
  for (const upstream of upstreamList) {
    forwardSetCookieHeaders(upstream, res);
  }
  return res;
}

function replyEmpty(status: number, upstreamList: Response[] = []) {
  const res = new NextResponse(null, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
  for (const upstream of upstreamList) {
    forwardSetCookieHeaders(upstream, res);
  }
  return res;
}

function getCookieNames(): string[] {
  const raw = process.env.AUTH_COOKIE_NAMES || DEFAULT_COOKIE_NAMES.join(",");
  const names = raw
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  return names.length > 0 ? names : DEFAULT_COOKIE_NAMES;
}

function buildCookieHeader(req: NextRequest, names: string[]): string {
  return req.cookies
    .getAll()
    .filter(({ name }) => names.includes(name))
    .map(({ name, value }) => `${name}=${encodeURIComponent(value)}`)
    .join("; ");
}

function getSetCookieList(upstream: Response): string[] {
  const headersWithGetSetCookie = upstream.headers as Headers & {
    getSetCookie?: () => string[];
  };
  if (typeof headersWithGetSetCookie.getSetCookie === "function") {
    const list = headersWithGetSetCookie.getSetCookie();
    if (list.length > 0) {
      return list;
    }
  }
  const single = upstream.headers.get("set-cookie");
  return single ? [single] : [];
}

function mergeCookieHeaders(
  currentCookieHeader: string,
  refreshUpstream: Response,
  allowedNames: string[],
): string {
  const jar = new Map<string, string>();

  if (currentCookieHeader) {
    for (const part of currentCookieHeader.split(";")) {
      const idx = part.indexOf("=");
      if (idx <= 0) continue;
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      if (allowedNames.includes(key)) {
        jar.set(key, val);
      }
    }
  }

  for (const rawSetCookie of getSetCookieList(refreshUpstream)) {
    const firstSegment = rawSetCookie.split(";")[0] ?? "";
    const idx = firstSegment.indexOf("=");
    if (idx <= 0) continue;
    const key = firstSegment.slice(0, idx).trim();
    const val = firstSegment.slice(idx + 1).trim();
    if (!allowedNames.includes(key)) continue;

    const lower = rawSetCookie.toLowerCase();
    const isExpired =
      val === "" ||
      lower.includes("max-age=0") ||
      lower.includes("expires=thu, 01 jan 1970");

    if (isExpired) {
      jar.delete(key);
    } else {
      jar.set(key, val);
    }
  }

  return Array.from(jar.entries())
    .map(([key, val]) => `${key}=${val}`)
    .join("; ");
}

function clearAuthCookies(res: NextResponse, names: string[]): void {
  for (const name of names) {
    res.cookies.set({
      name,
      value: "",
      path: "/",
      maxAge: 0,
      httpOnly: true,
      sameSite: "none",
      secure: true,
    });
  }
}

function forwardSetCookieHeaders(upstream: Response, res: NextResponse): void {
  for (const rawCookie of getSetCookieList(upstream)) {
    res.headers.append("set-cookie", rawCookie);
  }
}

async function readUpstreamErrorMessage(
  upstream: Response,
  fallback: string,
): Promise<string> {
  try {
    const data = (await upstream.clone().json()) as { message?: unknown };
    if (typeof data?.message === "string" && data.message.trim()) {
      return data.message;
    }
  } catch {
    // Ігноруємо помилку парсингу JSON і повертаємо fallback
  }
  return fallback;
}

async function postLogout(
  baseUrl: string,
  cookieHeader: string,
): Promise<Response> {
  return fetch(`${baseUrl}/auth/logout`, {
    method: "POST",
    headers: {
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      Accept: "application/json",
    },
    cache: "no-store",
  });
}

export async function POST(req: NextRequest) {
  const names = getCookieNames();
  const backendUrl = process.env.BACKEND_URL?.trim();

  if (!backendUrl) {
    return reply({ message: "Не задано BACKEND_URL" }, 500);
  }

  const cookieHeader = buildCookieHeader(req, names);

  try {
    const baseUrl = backendUrl.replace(/\/+$/, "");
    let upstream = await postLogout(baseUrl, cookieHeader);
    const upstreamsToForward: Response[] = [upstream];

    if (upstream.status === 401) {
      const refreshUpstream = await fetch(`${baseUrl}/auth/refresh`, {
        method: "POST",
        headers: {
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
          Accept: "application/json",
        },
        cache: "no-store",
      });
      upstreamsToForward.push(refreshUpstream);

      if (!refreshUpstream.ok) {
        const message = await readUpstreamErrorMessage(
          refreshUpstream,
          "Не вдалося оновити сесію",
        );
        return reply({ message }, refreshUpstream.status, upstreamsToForward);
      }

      const nextCookieHeader = mergeCookieHeaders(
        cookieHeader,
        refreshUpstream,
        names,
      );
      upstream = await postLogout(baseUrl, nextCookieHeader);
      upstreamsToForward.push(upstream);
    }

    if (upstream.status === 204 || upstream.ok) {
      const res = replyEmpty(204, upstreamsToForward);
      clearAuthCookies(res, names);
      return res;
    }

    const message = await readUpstreamErrorMessage(
      upstream,
      upstream.status === 401 || upstream.status === 403
        ? "Сесія вже недійсна"
        : "Помилка бекенду під час виходу",
    );
    return reply(
      { message, upstreamStatus: upstream.status },
      upstream.status,
      upstreamsToForward,
    );
  } catch {
    return reply(
      { message: "Мережева помилка під час звернення до бекенду" },
      502,
    );
  }
}
