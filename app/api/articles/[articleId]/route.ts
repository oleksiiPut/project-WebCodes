import { isAxiosError } from "axios";
import { NextResponse } from "next/server";
import { api } from "@/app/api/api";

type RouteContext = {
  params: Promise<{ articleId: string }>;
};

function reply(body: unknown, status: number) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { articleId } = await params;
  if (!/^[a-f\d]{24}$/i.test(articleId)) {
    return reply({ message: "Некоректний ідентифікатор статті" }, 400);
  }

  if (!process.env.BACKEND_URL) {
    return reply({ message: "Не задано BACKEND_URL" }, 503);
  }

  try {
    const { data } = await api.get(
      `/articles/${encodeURIComponent(articleId)}`,
      { headers: { "Cache-Control": "no-store" } },
    );
    return reply(data, 200);
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status === 400 || status === 404) {
      return reply(
        { message: status === 404 ? "Статтю не знайдено" : "Некоректний ідентифікатор статті" },
        status,
      );
    }

    console.error("Не вдалося отримати статтю з бекенду", {
      status,
      code: isAxiosError(error) ? error.code : undefined,
    });
    return reply({ message: "Не вдалося отримати статтю" }, 502);
  }
}
