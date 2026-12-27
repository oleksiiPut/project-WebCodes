'use client';
import css from './Authors.module.css';
import AuthorInfo from '@/components/AuthorInfo/AuthorInfo';
import { useInfiniteQuery } from '@tanstack/react-query';
import { getAuthorProfile } from '@/lib/api/clientApi';
import MessageNoStories from '@/components/MessageNoStories/MessageNoStories';
import { useParams } from 'next/navigation';
import Loader from '@/components/Loader/Loader';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import { useState } from 'react';
import type { AuthorProfileReaponse } from '../../../types/user';

export function AuthorClient() {
  const { authorId } = useParams<{ authorId: string }>();

  const [page, setPage] = useState(1);

  const {
    data,
    isLoading,
    isError,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteQuery<AuthorProfileReaponse>({
    queryKey: ['user', authorId, page],
    queryFn: ({ pageParam }) => getAuthorProfile(authorId, pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (allPages.length < lastPage.totalPages) {
        return allPages.length + 1;
      }

      return undefined;
    }
  });

  if (isLoading) {
    return <Loader />;
  }

  if (isError || !data) {
    return <p className={css.loader}>Проблема при завантаженнi</p>;
  }
  const { user, totalArticles } = data.pages[0];

  const articles = data.pages.flatMap((page) => page.articles);

  return (
    <section className={css.profile}>
      <div className={css.profileAvatar}>
        <AuthorInfo
          avatarUrl={user.avatarUrl ?? ''}
          name={user.name}
          saved={totalArticles ?? 0}
        />
        <div>
          <h2 className={css.subtitle}>Статті</h2>
          <ul className={css.storiesList}>
            {articles.length > 0 ? (
              articles.map((article) => (
                <li key={article._id}>
                  <ArticlesCard article={article} />
                </li>
              ))
            ) : (
              <MessageNoStories
                text="Цей користувач ще не публікував статей"
                buttonText="Назад до статей"
              />
            )}
          </ul>
          {hasNextPage && (
            <button
              type="button"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className={css.paginationBtn}
            >
              Показати ще
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
