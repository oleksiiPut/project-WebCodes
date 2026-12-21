'use client';

import Image from 'next/image';
import type { Article } from '@/types/article';
import ActionButton from '../ActionButton/ActionButton';
import styles from './ArticlesCard.module.css';

interface ArticlesCardProps {
  article: Article;
}

export default function ArticlesCard({ article }: ArticlesCardProps) {
  return (
    <article className={styles.content}>
      <Image src={article.img} alt={article.title} width={384} height={240} />
      <p>{article.category.name}</p>
      <h3 className={styles.title}>{article.title}</h3>
      <p>{article.ownerId.name}</p>
      <div>
        <span>{article.date}</span>
        <span>{article.rate}</span>
      </div>
      <ActionButton text="Переглянути статтю" href={`/articles/${article._id}`} />
      <button type="button"></button>
    </article>
  );
}
