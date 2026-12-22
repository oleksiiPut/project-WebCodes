'use client';
import css from './Authors.module.css';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import { getSavedArticles, getAuthorById } from '@/lib/api/clientApi';
import MessageNoStories from '@/components/MessageNoStories/MessageNoStories';
import { useParams } from 'next/navigation';

export function AuthorClient() {
  const { id } = useParams<{ id: string }>();

  const {
    data: user,
    isLoading,
    isError
  } = useQuery({
    queryKey: ['user', id],
    queryFn: () => getAuthorById(id)
  });

  if (isLoading) {
    return <p className={css.loader}>Завантаження...</p>;
  }

  if (isError || !user) {
    return <p className={css.loader}>Проблема при завантаженнi</p>;
  }

  return (
    <section className={css.profile}>
      <div className={css.profileAvatar}>
        <Image
          src={user.avatarUrl || ''}
          alt={user.name}
          width="199"
          height="199"
          className={css.avatar}
        ></Image>
        <div>
          <h2 className={css.name}>{user.name}</h2>
          <p className={css.saved}>
            Збережень:{' '}
            <span className={css.span}>
              {/* {data.articles.length ? data.articles.length : 0} */}
            </span>
          </p>
        </div>
        <div>
          <h2 className={css.subtitle}>Статті</h2>
          <ul className={css.storiesList}>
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
