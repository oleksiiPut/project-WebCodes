import { NextRequest, NextResponse } from "next/server";

const DEFAULT_COOKIE_NAMES = ["accessToken", "refreshToken", "sessionId"];

function reply(body: unknown, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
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
  const headersWithGetSetCookie = upstream.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const setCookies =
    typeof headersWithGetSetCookie.getSetCookie === "function"
      ? headersWithGetSetCookie.getSetCookie()
      : [];

  if (setCookies.length > 0) {
    for (const rawCookie of setCookies) {
      res.headers.append("set-cookie", rawCookie);
    }
    return;
  }

  const single = upstream.headers.get("set-cookie");
  if (single) {
    res.headers.append("set-cookie", single);
  }
}

export async function POST(req: NextRequest) {
  const backendUrl = process.env.BACKEND_URL?.trim();
  if (!backendUrl) {
    return reply({ message: "Не задано BACKEND_URL" }, 503);
  }

  const names = getCookieNames();
  const cookieHeader = buildCookieHeader(req, names);
  if (!cookieHeader) {
    const res = reply({ authenticated: false, reason: "missing_session" }, 401);
    clearAuthCookies(res, names);
    return res;
  }

  try {
    const baseUrl = backendUrl.replace(/\/+$/, "");
    const upstream = await fetch(`${baseUrl}/auth/refresh`, {
      method: "POST",
      headers: {
        Cookie: cookieHeader,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (upstream.ok) {
      const res = reply(
        { authenticated: true, message: "Session refreshed" },
        200,
      );
      forwardSetCookieHeaders(upstream, res);
      return res;
    }

    if (upstream.status === 401 || upstream.status === 403) {
      const res = reply({ authenticated: false, reason: "expired" }, 401);
      clearAuthCookies(res, names);
      return res;
    }

    return reply(
      { authenticated: false, reason: "upstream_error" },
      upstream.status >= 400 ? upstream.status : 502,
    );
  } catch {
    return reply({ authenticated: false, reason: "network_error" }, 502);
  }
}
