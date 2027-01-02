import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const names = (
    process.env.AUTH_COOKIE_NAMES || "accessToken,refreshToken,sessionId"
  )
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

  const hasAuthCookie = names.some((name) =>
    Boolean(request.cookies.get(name)?.value),
  );

  if (!hasAuthCookie) {
    const loginUrl = new URL("/auth/login", request.url);
    const response = NextResponse.redirect(loginUrl);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/profile/:path*", "/new-article/:path*"],
};
