import { NextRequest, NextResponse } from "next/server";
import { api } from "@/app/api/api";
import { isAxiosError } from "axios";

function reply(body: unknown, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export async function GET(req: NextRequest) {
  const names = (
    process.env.AUTH_COOKIE_NAMES || "accessToken,refreshToken,sessionId"
  )
    .split(",")
    .map((name) => name.trim());
  const cookie = req.cookies
    .getAll()
    .filter(({ name }) => names.includes(name))
    .map(({ name, value }) => name + "=" + encodeURIComponent(value))
    .join("; ");
  if (!cookie) return reply({ message: "Потрібно увійти" }, 401);
  if (!process.env.BACKEND_URL)
    return reply({ message: "Не задано BACKEND_URL" }, 503);
  try {
    const { data } = await api.get("/users/me", {
      headers: { Cookie: cookie },
    });
    const user = data?.data?.user ?? data?.user ?? data?.data ?? data;
    if (typeof user?._id !== "string" || typeof user?.name !== "string")
      return reply({ message: "Невідомий формат профілю" }, 502);
    if (
      !Array.isArray(user.savedArticles) ||
      !user.savedArticles.every((articleId: unknown) => typeof articleId === "string")
    )
      return reply({ message: "Невідомий формат збережених статей" }, 502);
    const { _id, name, email, avatarUrl, savedArticles } = user;
    return reply({ _id, name, email, avatarUrl, savedArticles }, 200);
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status === 401 || status === 403)
      return reply({ message: "Сесія недійсна" }, status);
    return reply({ message: "Не вдалося отримати профіль" }, 502);
  }
}
