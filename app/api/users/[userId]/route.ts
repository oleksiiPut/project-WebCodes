import { NextRequest, NextResponse } from 'next/server';
import { isAxiosError } from 'axios';
import { api } from '../../api';

interface RouteContext {
  params: Promise<{ userId: string }>;
}

export async function GET(request: NextRequest, { params }: RouteContext) {
    try {
        const { userId } = await params;
        const { searchParams } = new URL(request.url);
        const page = searchParams.get('page') ?? '1';
        const perPage = searchParams.get('perPage') ?? '6';

        const { data } = await api.get(`/users/${userId}`, {
            params: { page, perPage },
        });

        return NextResponse.json(data);
    } catch (error: unknown) {
        if (isAxiosError(error)) {
            return NextResponse.json(
                { message: error.response?.data?.message || 'Failed to fetch user' },
                { status: error.response?.status || 500 }
            );
        }

        return NextResponse.json(
            { message: 'Internal Server Error' },
            { status: 500 }
        );
    }
}