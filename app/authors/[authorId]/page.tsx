import { AuthorClient } from './Authors.client';
import { Metadata } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { getAuthorById } from '@/lib/api/clientApi';

type Props = {
  params: Promise<{ authorId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { authorId } = await params;
  const user = await getAuthorById(authorId);

  return {
    title: `User: ${user.name}`,
    description: `Profile of ${user.name}`,
    openGraph: {
      title: `User: ${user.name}`,
      description: `Profile of ${user.name}`,
      url: `https://website.com/users/${authorId}`
    }
  };
}

export default async function AuthorPage({ params }: Props) {
  const { authorId } = await params;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['author', authorId],
    queryFn: () => getAuthorById(authorId)
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AuthorClient />
    </HydrationBoundary>
  );
}
