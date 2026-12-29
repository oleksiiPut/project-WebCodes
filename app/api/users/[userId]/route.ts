import { NextRequest, NextResponse } from 'next/server';
import { api } from '@/app/api/api';
import { isAxiosError } from 'axios';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const { userId } = await params;
    const page = request.nextUrl.searchParams.get('page') ?? '1';
    const perPage = request.nextUrl.searchParams.get('perPage') ?? '6';

    const { data } = await api.get(`/users/${userId}`, {
      params: { page, perPage }
    });

    return NextResponse.json(data);
  } catch (error) {
    if (isAxiosError(error)) {
      return NextResponse.json(error.response?.data, {
        status: error.response?.status ?? 500
      });
    }
    return NextResponse.json({ message: 'Server error' }, { status: 500 });
  }
}
