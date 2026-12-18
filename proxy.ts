import { NextRequest, NextResponse } from "next/server";
export function proxy(request: NextRequest) {
  const names = (
    process.env.AUTH_COOKIE_NAMES || "accessToken,refreshToken,sessionId"
  ).split(",");
  if (!names.some((name) => request.cookies.get(name.trim())?.value))
    return NextResponse.redirect(new URL("/auth/login", request.url));
  return NextResponse.next();
}
export const config = { matcher: ["/profile/:path*", "/new-article/:path*"] };
