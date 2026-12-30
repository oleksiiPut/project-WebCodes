'use client';

import AuthorInfo from '@/components/AuthorInfo/AuthorInfo';
import HabbitsArticles from '@/components/HabbitsArticles/HabbitsArticles';
import type { AuthorProfileResponse } from '@/types/user';
import css from './Authors.module.css';

interface Props {
  authorId: string;
  user: AuthorProfileResponse['user'];
  totalArticles: number;
}

export function AuthorClient({ authorId, user, totalArticles }: Props) {
  return (
    <section className={css.profile}>
      <div className="container">
        <div className={css.profileAvatar}>
          <AuthorInfo avatarUrl={user.avatarUrl} name={user.name} articlesAmount={totalArticles} />
        </div>
        <h2 className={css.subtitle}>Статті</h2>
        <HabbitsArticles source="author" authorId={authorId} />
      </div>
    </section>
  );
}
