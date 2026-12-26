import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { isAxiosError } from "axios";
import { api } from "@/app/api/api";

type RouteContext = {
  params: Promise<{ articleId: string }>;
};

async function updateSavedArticle(
  context: RouteContext,
  method: "POST" | "DELETE",
) {
  const { articleId } = await context.params;
  const cookieStore = await cookies();

  try {
    const { data } = await api.request({
      url: `/users/me/saved/${encodeURIComponent(articleId)}`,
      method,
      headers: { Cookie: cookieStore.toString() },
    });

    return NextResponse.json(data);
  } catch (error) {
    if (isAxiosError(error)) {
      return NextResponse.json(error.response?.data ?? { message: "Request failed" }, {
        status: error.response?.status ?? 500,
      });
    }

    console.error("Не вдалося оновити збережену статтю:", error);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}

export async function POST(_request: Request, context: RouteContext) {
  return updateSavedArticle(context, "POST");
}

export async function DELETE(_request: Request, context: RouteContext) {
  return updateSavedArticle(context, "DELETE");
}
