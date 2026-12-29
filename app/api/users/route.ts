import { NextRequest, NextResponse } from "next/server";
import { isAxiosError } from "axios";
import { api } from "@/app/api/api";

export async function GET(request: NextRequest) {
  try {
    const page = request.nextUrl.searchParams.get("page") ?? "1";
    const perPage = request.nextUrl.searchParams.get("perPage") ?? "6";

    const { data } = await api.get("/users", {
      params: { page, perPage },
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error("GET /api/users proxy error:", error);
    if (isAxiosError(error)) {
      return NextResponse.json(
        {
          message:
            error.response?.data?.message ??
            error.message ??
            "Не вдалося завантажити авторів",
        },
        { status: error.response?.status ?? 500 },
      );
    }
    return NextResponse.json({ message: "Помилка сервера" }, { status: 500 });
  }
}
