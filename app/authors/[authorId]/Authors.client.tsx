'use client';
import css from './Authors.module.css';
import AuthorInfo from '@/components/AuthorInfo/AuthorInfo';
import { useQuery } from '@tanstack/react-query';
import {
  getAuthorSaved,
  getAuthorById,
  getAuthorArticles
} from '@/lib/api/clientApi';
import MessageNoStories from '@/components/MessageNoStories/MessageNoStories';
import { useParams } from 'next/navigation';
import Loader from '@/components/Loader/Loader';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';

export function AuthorClient() {
  const { id } = useParams<{ id: string }>();

  const {
    data: user,
    isLoading: isAuthorLoading,
    isError: isAuthorError
  } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getAuthorById(id)
  });

  const { data: savedArticles } = useQuery({
    queryKey: ['articles', id],
    queryFn: () => getAuthorSaved(id)
  });

  const { data: articles, isLoading: isArticlesLoading } = useQuery({
    queryKey: ['authorArticles', id],
    queryFn: () => getAuthorArticles(id)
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
          saved={savedArticles?.totalArticles ?? 0}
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
