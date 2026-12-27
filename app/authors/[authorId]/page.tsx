import { AuthorClient } from './Authors.client';
import { Metadata } from 'next';
import { QueryClient } from '@tanstack/react-query';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { getAuthorProfile } from '@/lib/api/clientApi';

type Props = {
  params: Promise<{ userId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { userId } = await params;
  const data = await getAuthorProfile(userId, 1);

  return {
    title: `User: ${data.user.name}`,
    description: `Profile of ${data.user.name}`,
    openGraph: {
      title: `User: ${data.user.name}`,
      description: `Profile of ${data.user.name}`,
      url: `https://website.com/users/${userId}`
    }
  };
}

export default async function AuthorPage({ params }: Props) {
  const { userId } = await params;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['author', userId, 1],
    queryFn: () => getAuthorProfile(userId, 1)
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AuthorClient />
    </HydrationBoundary>
  );
}
