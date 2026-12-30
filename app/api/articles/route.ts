import { NextRequest, NextResponse } from 'next/server';
import { api } from '../api';
import { isAxiosError } from 'axios';
import { ValidationError } from 'yup';
import { articleFormSchema, MAX_IMAGE_SIZE } from '@/lib/articleFormValidation';

export async function GET(request: NextRequest) {
  if (!process.env.BACKEND_URL) {
    return NextResponse.json({ message: 'Не задано BACKEND_URL' }, { status: 503 });
  }
  try {
    const page = Number(request.nextUrl.searchParams.get('page') ?? 1);
    const perPage = Number(request.nextUrl.searchParams.get('perPage') ?? 8);
    const type = request.nextUrl.searchParams.get('type') ?? '';
    const category = request.nextUrl.searchParams.get('category') ?? '';

    const res = await api.get('/articles', {
      params: {
        page,
        perPage,
        ...(type && { type }),
        ...(category && { category }),
      },
    });

    return NextResponse.json(res.data, { status: res.status });
  } catch (error) {
    if (isAxiosError(error)) {
      return NextResponse.json(
        { message: error.response?.data?.message ?? 'Помилка завантаження статей' },
        { status: error.response?.status ?? 502 }
      );
    }

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST is independent of the existing article-list GET handler.
export async function POST(request: NextRequest) {
  const reply = (body: unknown, status: number) =>
    NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

  const names = (process.env.AUTH_COOKIE_NAMES || "accessToken,refreshToken,sessionId")
    .split(",").map((name) => name.trim());
  const cookie = request.cookies.getAll()
    .filter(({ name, value }) => names.includes(name) && value)
    .map(({ name, value }) => name + "=" + encodeURIComponent(value))
    .join("; ");

  if (!cookie) return reply({ message: "Потрібно увійти" }, 401);
  if (!process.env.BACKEND_URL) return reply({ message: "Не задано BACKEND_URL" }, 503);
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("multipart/form-data;")) {
    return reply({ message: "Очікується multipart/form-data" }, 415);
  }

  // Reject unexpectedly large bodies before parsing if the length is known.
  // Leave headroom for UTF-8 text and multipart headers.
  const length = Number(request.headers.get("content-length"));
  if (length > MAX_IMAGE_SIZE + 128 * 1024) {
    return reply({ message: "Розмір фото не повинен перевищувати 1 МБ" }, 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply({ message: "Некоректні дані форми" }, 400);
  }

  try {
    const values = await articleFormSchema.validate({
      img: form.get("img"),
      title: form.get("title"),
      article: form.get("article"),
      category: form.get("category"),
    });
    const payload = new FormData();
    payload.append("img", values.img, values.img.name);
    payload.append("title", values.title);
    payload.append("article", values.article);
    payload.append("category", values.category);

    // Axios creates the multipart boundary for the new FormData.
    const response = await api.post("/articles", payload, {
      headers: { Cookie: cookie },
      timeout: 30000,
    });
    return reply(response.data, response.status);
  } catch (error) {
    if (error instanceof ValidationError) {
      return reply({ message: error.message }, 400);
    }
    if (isAxiosError(error)) {
      const status = error.response?.status;
      const message = error.response?.data?.message;
      return reply(
        { message: typeof message === "string" ? message : "Не вдалося зберегти статтю" },
        status && status >= 400 && status < 600 ? status : 502,
      );
    }
    return reply({ message: "Не вдалося зберегти статтю" }, 500);
  }
}
