'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from "next/link";
import { getPopularArticles, getRecommendedArticles } from '@/lib/api/clientApi';
import MessageNoStories from "@/components/MessageNoStories/MessageNoStories";
import Loader from '../Loader/Loader';
import Container from '@/components/Container/Container';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import styles from './Popular.module.css';

interface PopularProps {
  title: string;
  desktopPerPage: number;
  tabletPerPage: number;
  mobilePerPage: number;
  articleId?: string;
  showViewAll?: boolean;
}

export default function Popular({
  title,
  desktopPerPage,
  tabletPerPage,
  mobilePerPage,
  articleId,
  showViewAll = !articleId,
}: PopularProps) {
  const [perPage, setPerPage] = useState<number | null>(null);
  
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

  const { data, isLoading: isQueryLoading, isError } = useQuery({
    queryKey: ['articles', articleId ? 'recommended' : 'popular', perPage, articleId],
    queryFn: () =>
      articleId
        ? getRecommendedArticles(articleId, perPage!)
        : getPopularArticles(perPage!),
    enabled: perPage !== null,
  });

  const isLoading = perPage === null || isQueryLoading;

  const articles = data?.articles ?? [];

  return (
    <section className={`surface ${styles.section}`}>
      <Container>
        <div className={styles.content}>
          <h2 className={styles.title}>{title}</h2>
          {isLoading && <Loader />}
          {isError && <p>Не вдалось завантажити популярні історії</p>}
          {!isLoading && !isError && articles.length === 0 && (
            <MessageNoStories
              text="Популярних історій поки немає"
              buttonText="До статей"
            />
          )}

          {!isLoading && !isError && articles.length > 0 && (
            <>
              <ul className={styles.grid} role="list">
                {articles.map((article) => (
                  <li className={styles.item} key={article._id}>
                    <ArticlesCard article={article} />
                  </li>
                ))}
              </ul>

              {showViewAll && (
                <Link
                  href={`/articles`}
                  className={`button-primary ${styles.actionButton}`}
                >
                  Переглянути всі
                </Link>
              )} 
            </>   
          )}

        </div>
      </Container>
    </section>
  );
}
