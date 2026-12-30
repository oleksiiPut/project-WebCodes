import { NextRequest, NextResponse } from "next/server";
import { api } from '../../api';
import { isAxiosError } from 'axios';

export async function GET(request: NextRequest) {
  if (!process.env.BACKEND_URL) {
    return NextResponse.json({message: 'Не задано BACKEND_URL' }, { status: 503 });
  }
  try {
    const page = Number(request.nextUrl.searchParams.get('page') ?? 1);
    const perPage = Number(request.nextUrl.searchParams.get('perPage') ?? 3);
    const articleId = request.nextUrl.searchParams.get('articleId') ?? '';

    const res = await api.get('/articles/recommended', {
      params: {
        page,
        perPage,
        ...(articleId && { articleId }),
      },
    });

    return NextResponse.json(res.data, { status: res.status });
    }catch (error) {
    if (isAxiosError(error)) {
      return NextResponse.json(
        { message: error.response?.data?.message ?? 'Помилка завантаження статей' },
        { status: error.response?.status ?? 502 }
      );
    }

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}