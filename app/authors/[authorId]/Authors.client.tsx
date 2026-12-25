'use client';
import css from './Authors.module.css';
import AuthorInfo from '@/components/AuthorInfo/AuthorInfo';
import { useQuery } from '@tanstack/react-query';
import { getAuthorSaved, getAuthorById } from '@/lib/api/clientApi';
import MessageNoStories from '@/components/MessageNoStories/MessageNoStories';
import { useParams } from 'next/navigation';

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

  if (isAuthorLoading) {
    return <p className={css.loader}>Завантаження...</p>;
  }

  if (isAuthorError || !user) {
    return <p className={css.loader}>Проблема при завантаженнi</p>;
  }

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
            {}
            <MessageNoStories
              text="Цей користувач ще не публікував статей"
              buttonText="Назад до статей"
            />
          </ul>
        </div>
      </div>
    </section>
  );
}
