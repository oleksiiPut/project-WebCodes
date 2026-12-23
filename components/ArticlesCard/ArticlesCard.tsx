'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Article } from '@/types/article';
import { useAuthStore } from '@/lib/store/authStore';
import css from './ArticlesCard.module.css';

interface ArticlesCardProps {
  article: Article;
  onSaveToggle?: (articleId: string, isSaved: boolean) => void;
  isSaving?: boolean;
}

function formatDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }
  return dateStr;
}

export default function ArticlesCard({
  article,
  onSaveToggle,
  isSaving = false,
}: ArticlesCardProps) {
  const user = useAuthStore((state) => state.user);

  const isOwner = Boolean(user && user._id === article.ownerId?._id);
  const isSaved = Boolean(user?.savedArticles?.includes(article._id));

  return (
    <article className={css.card}>
      <div className={css.imageWrapper}>
        <Image
          src={article.img || '/placeholder-article.webp'}
          alt={article.title}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1439px) 50vw, 33vw"
          className={css.image}
        />
      </div>

      <div className={css.content}>
        <span className={css.category}>{article.category?.name}</span>

        <h2 className={css.title}>{article.title}</h2>

        <div className={css.meta}>
          <p className={css.author}>{article.ownerId?.name}</p>
          <div className={css.stats}>
            <span>{formatDate(article.date)}</span>
            <span aria-hidden="true">•</span>
            <span className={css.rate}>
              {article.rate}
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </span>
          </div>
        </div>

        <div className={css.actions}>
          <Link
            href={`/articles/${article._id}`}
            className={`button-secondary ${css.viewBtn}`}
          >
            Переглянути статтю
          </Link>

          {isOwner ? (
            <Link
              href={`/articles/${article._id}/edit`}
              className={`button-secondary ${css.iconBtn}`}
              aria-label="Редагувати статтю"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M12 20h9" strokeLinecap="round" />
                <path
                  d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
          ) : (
            <button
              type="button"
              className={`${isSaved ? 'button-primary' : 'button-secondary'} ${
                css.iconBtn
              }`}
              disabled={isSaving}
              aria-label={isSaved ? 'Видалити зі збережених' : 'Зберегти статтю'}
              aria-pressed={isSaved}
              onClick={() => onSaveToggle?.(article._id, isSaved)}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill={isSaved ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}