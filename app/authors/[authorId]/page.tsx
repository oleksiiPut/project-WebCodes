import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { isAxiosError } from 'axios';
import { QueryClient, HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { api } from '@/app/api/api';
import type { AuthorProfileResponse } from '@/types/user';
import { AuthorClient } from './Authors.client';

type Props = { params: Promise<{ authorId: string }> };

const getAuthorData = cache(async (authorId: string) => {
  try {
    const { data } = await api.get<AuthorProfileResponse>(
      `/users/${encodeURIComponent(authorId)}`, { params: { page: 1, perPage: 6 } },
    );
    return data;
  } catch (error) {
    if (isAxiosError(error) && [400, 404].includes(error.response?.status ?? 0)) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { authorId } = await params;
  const { user } = await getAuthorData(authorId);
  const title = `${user.name} | Щоденці`;
  const description = `Профіль автора ${user.name}`;
  return { title, description, openGraph: { title, description } };
}

export default async function AuthorPage({ params }: Props) {
  const { authorId } = await params;
  const data = await getAuthorData(authorId);
  const queryClient = new QueryClient();
  queryClient.setQueryData(['author', { category: undefined, perPage: 6, authorId }], {
    pages: [data], pageParams: [1],
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AuthorClient authorId={authorId} user={data.user} totalArticles={data.totalArticles} />
    </HydrationBoundary>
  );
}
