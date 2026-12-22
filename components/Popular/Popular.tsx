'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getPopularArticles } from '@/lib/api/clientApi';
import MessageNoStories from "@/components/MessageNoStories/MessageNoStories";
import Loader from '../Loader/Loader';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import ActionButton from '../ActionButton/ActionButton';
import styles from './Popular.module.css';

interface PopularProps {
  title: string;
  desktopPerPage: number;
  tabletPerPage: number;
  mobilePerPage: number;
  categoryId?: string;
}

export default function Popular({
  title,
  desktopPerPage,
  tabletPerPage,
  mobilePerPage,
  categoryId,
}: PopularProps) {
    const [perPage, setPerPage] = useState(desktopPerPage);
  
      useEffect(() => {
    const updatePerPage = () => {
      const width = window.innerWidth;
      if (width >= 1440) {
        setPerPage(desktopPerPage);
      } else if (width >= 768) {
        setPerPage(tabletPerPage);
      } else {
        setPerPage(mobilePerPage);
      }
    };

        updatePerPage();
    window.addEventListener('resize', updatePerPage);
    return () => window.removeEventListener('resize', updatePerPage);
  }, [desktopPerPage, tabletPerPage, mobilePerPage]);

  const {data, isLoading, isError} = useQuery({
    queryKey: ["articles", "popular", perPage, categoryId],
    queryFn: () => getPopularArticles(perPage) 
  })

  if (isLoading) {
    return <Loader />;
  }

  if (isError) {
    return <p>Не вдалось завантажити популярні історії</p>;
  }

  if (!data || data.articles.length === 0) {
    return (
      <MessageNoStories
        text="Популярних історій поки немає"
        buttonText="До статей"
      />
    );
  }

  const articles = data?.articles ?? [];

  return (
    <section className={`surface section-large`}>
      <div className={`container`}>
        <div className={styles.content}>
          <h2 className={styles.title}>{title}</h2>
          {isLoading && <Loader />}
          {!isLoading && articles.length > 0 && (
          <ul className={styles.grid} role="list">
            {articles.map((article) => (
              <li className={styles.item} key={article._id}>
                <ArticlesCard article={article} />
              </li>
            ))}
          </ul>
          )}

          <ActionButton
            text="Переглянути всі"
            href={`/articles`}
            variant="primary"
            className={styles.actionButton}
          />
        </div>
      </div>
    </section>
  );
}
