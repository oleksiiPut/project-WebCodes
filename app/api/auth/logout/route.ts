import { NextRequest, NextResponse } from "next/server";

const DEFAULT_COOKIE_NAMES = ["accessToken", "refreshToken", "sessionId"];

function reply(body: unknown, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

function replyEmpty(status: number, upstream?: Response) {
  const res = new NextResponse(null, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
  if (upstream) {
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
  const names = getCookieNames();
  const backendUrl = process.env.BACKEND_URL?.trim();

  if (!backendUrl) {
    const res = reply(
      { message: "Не задано BACKEND_URL", fallbackCleared: true },
      200,
    );
    clearAuthCookies(res, names);
    return res;
  }

  const cookieHeader = buildCookieHeader(req, names);

  try {
    const baseUrl = backendUrl.replace(/\/+$/, "");
    const upstream = await fetch(`${baseUrl}/auth/logout`, {
      method: "POST",
      headers: {
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        Accept: "application/json",
      },
      cache: "no-store",
    });

    if (upstream.status === 204 || upstream.ok) {
      const res = replyEmpty(204, upstream);
      clearAuthCookies(res, names);
      return res;
    }

    if (upstream.status === 401 || upstream.status === 403) {
      const res = reply(
        { message: "Сесія вже недійсна", fallbackCleared: true },
        401,
      );
      forwardSetCookieHeaders(upstream, res);
      clearAuthCookies(res, names);
      return res;
    }

    const res = reply(
      {
        message: "Помилка бекенду під час виходу",
        fallbackCleared: true,
        upstreamStatus: upstream.status,
      },
      200,
    );
    forwardSetCookieHeaders(upstream, res);
    clearAuthCookies(res, names);
    return res;
  } catch {
    const res = reply(
      {
        message: "Мережева помилка; локальну сесію очищено",
        fallbackCleared: true,
      },
      200,
    );
    clearAuthCookies(res, names);
    return res;
  }
}
