'use client';
import css from './Authors.module.css';
import AuthorInfo from '@/components/AuthorInfo/AuthorInfo';
import { useQuery } from '@tanstack/react-query';
import { getAuthorById, getAuthorArticles } from '@/lib/api/clientApi';
import MessageNoStories from '@/components/MessageNoStories/MessageNoStories';
import { useParams } from 'next/navigation';
import Loader from '@/components/Loader/Loader';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';

export function AuthorClient() {
  const { authorId } = useParams<{ authorId: string }>();

  const {
    data: user,
    isLoading: isAuthorLoading,
    isError: isAuthorError
  } = useQuery({
    queryKey: ['user', authorId],
    queryFn: () => getAuthorById(authorId)
  });

  const { data: articles, isLoading: isArticlesLoading } = useQuery({
    queryKey: ['authorArticles', authorId],
    queryFn: () => getAuthorArticles(authorId)
  });

  if (isAuthorError || !user) {
    return <p className={css.loader}>Проблема при завантаженнi</p>;
  }

  const articlesList = articles?.articles ?? [];

  return (
    <section className={css.profile}>
      <div className={css.profileAvatar}>
        <AuthorInfo
          avatarUrl={user.avatarUrl ?? ''}
          name={user.name}
          saved={articles?.totalArticles ?? 0}
        />
        <div>
          <h2 className={css.subtitle}>Статті</h2>
          <ul className={css.storiesList}>
            {(isArticlesLoading || isAuthorLoading) && <Loader />}

            {articlesList.length > 0 ? (
              articlesList.map((article) => (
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
        </div>
      </div>
    </section>
  );
}
