import { NextRequest, NextResponse } from "next/server";
import { api } from "@/app/api/api";
import { isAxiosError } from "axios";


export async function POST(req: NextRequest) {
  if (!process.env.BACKEND_URL)
    return NextResponse.json(
      { message: "Не задано BACKEND_URL" },
      { status: 503 },
    );

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Некоректні дані" }, { status: 400 });
  }

  try {
    const { data, status, headers } = await api.post("/auth/register", body);
    const response = NextResponse.json(data, { status });

    const setCookie = headers["set-cookie"];
    if (Array.isArray(setCookie))
      setCookie.forEach((cookie) =>
        response.headers.append("set-cookie", cookie),
      );

    return response;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      return NextResponse.json(
        { message: error.response.data?.message ?? "Помилка реєстрації" },
        { status: error.response.status },
      );
    }
    return NextResponse.json(
      { message: "Сервер недоступний" },
      { status: 502 },
    );
  }
}
