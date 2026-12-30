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
    if (isAxiosError(error)) {
      const status = error.response?.status ?? 500;
      const message = error.response?.data?.message;
      console.error("GET /api/users proxy error", {
        status,
        code: error.code,
      });
      return NextResponse.json(
        {
          message:
            status < 500 && typeof message === "string"
              ? message
              : "Не вдалося завантажити авторів",
        },
        { status },
      );
    }
    console.error("GET /api/users proxy error", { status: 500 });
    return NextResponse.json({ message: "Помилка сервера" }, { status: 500 });
  }
}
