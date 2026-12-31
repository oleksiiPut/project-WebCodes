'use client';

import Link from "next/link";
import Image from 'next/image';
import type { Article } from '@/types/article';
import styles from './ArticlesCard.module.css';

interface ArticlesCardProps {
  article: Article;
}

function formatDate(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('T')[0].split('-');
  if (!year || !month || !day) return dateString;
  return `${day}.${month}.${year}`;
}

export default function ArticlesCard({ article }: ArticlesCardProps) {
  return (
    <article className={styles.card}>
      <Image
        className={styles.image}
        src={article.img}
        alt={article.title}
        width={384}
        height={240}
      />
      <div className={styles.content}>
        <p className={styles.category}>{article.category.name}</p>
        <h3 className={styles.title}>{article.title}</h3>
        <p className={styles.author}>{article.ownerId.name}</p>
        <div className={styles.meta}>
          <span className={styles.date}>{formatDate(article.date)}</span>
          <span className={styles.rating}>
            {article.rate}
            <svg className={styles.saveIcon} width={16} height={16} aria-hidden="true">
              <use href="/images/sprite.svg#icon-bookmark" />
            </svg>
          </span>
        </div>
        <div className={styles.actions}>
          <Link
            href={`/articles/${article._id}`}
            className={`button-secondary ${styles.actionButton}`}
          >
            Переглянути статтю
          </Link>
          {/* Here must be SaveArticleAction Component.  */}
          <button className={styles.saveButton} type="button">
            <svg className={styles.saveIcon} width={24} height={24} aria-hidden="true">
              <use href="/images/sprite.svg#icon-bookmark" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}
