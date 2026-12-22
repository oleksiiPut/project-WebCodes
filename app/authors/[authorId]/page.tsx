import { AuthorClient } from './Authors.client';
import { Metadata } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { getAuthorById } from '@/lib/api/clientApi';

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await getAuthorById(id);

  return {
    title: `User: ${user.name}`,
    description: `Profile of ${user.name}`,
    openGraph: {
      title: `User: ${user.name}`,
      description: `Profile of ${user.name}`,
      url: `https://website.com/users/${id}`
    }
  };
}

export default async function AuthorPage({ params }: Props) {
  const { id } = await params;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['author', id],
    queryFn: () => getAuthorById(id)
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AuthorClient />
    </HydrationBoundary>
  );
}
