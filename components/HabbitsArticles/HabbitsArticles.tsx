//виклик <HabbitsArticles  source="articles" /> ('articles','home','saved','author','my','history')

'use client';

import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  getArticles,
  getCategories,
  getPopularArticles,
  getSavedArticles,
} from '@/lib/api/clientApi';
import { ArticlesResponse } from '@/types/article';
import CategoriesFilter from '@/components/CategoriesFilter/CategoriesFilter';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import Pagination from '@/components/Pagination/Pagination';
import Loader from '@/components/Loader/Loader';
import css from './HabbitsArticles.module.css';

export type ArticlesSource = 'articles' | 'home' | 'saved' | 'author' | 'my' | 'history';

interface FetchContext {
  page: number;
  perPage: number;
  category?: string;
  authorId?: string;
}

interface SourceConfig {
  fetcher: (ctx: FetchContext, signal?: AbortSignal) => Promise<ArticlesResponse>;
  perPage: {
    desktop: number; // >= 1440px
    tablet: number;  // >= 768px
    mobile: number;  // < 768px
  };
  showFilters: boolean;
  showPagination: boolean;
}

const ARTICLES_CONFIG: Record<ArticlesSource, SourceConfig> = {
  articles: {
    fetcher: ({ page, perPage, category }, signal) =>
      getArticles({ page, perPage, category }, signal),
    perPage: { desktop: 9, tablet: 8, mobile: 8 },
    showFilters: true,
    showPagination: true,
  },
  home: {
    fetcher: ({ perPage }) =>
      getPopularArticles( perPage ),
    perPage: { desktop: 3, tablet: 4, mobile: 4 },
    showFilters: false,
    showPagination: false,
  },
   history: {
    fetcher: ({ perPage }) =>
      getPopularArticles( perPage ),
    perPage: { desktop: 3, tablet: 2, mobile: 3 },
    showFilters: false,
    showPagination: false,
  },
  saved: {
    fetcher: ({ page, perPage }) => getSavedArticles(page, perPage),
    perPage: { desktop: 6, tablet: 6, mobile: 6 },
    showFilters: false,
    showPagination: true,
  },
  author: {
    // Замінити на getAuthorArticles({ authorId, page, perPage }, signal), коли з'явиться в clientApi
    fetcher: ({ page, perPage }, signal) =>
      getArticles({ page, perPage }, signal),
    perPage: { desktop: 6, tablet: 6, mobile: 6 },
    showFilters: false,
    showPagination: true,
  },
  my: {
    // Замінити на getMyArticles({ page, perPage }, signal), коли з'явиться в clientApi
    fetcher: ({ page, perPage }, signal) =>
      getArticles({ page, perPage }, signal),
    perPage: { desktop: 6, tablet: 6, mobile: 6 },
    showFilters: false,
    showPagination: true,
  },
};

interface HabbitsArticlesProps {
  /** Джерело статей: визначає API-функцію, кількість карток на брейкпоінтах, фільтри та пагінацію */
  source?: ArticlesSource;
  /** ID автора (потрібен для source="author") */
  authorId?: string;
  /** Початкова вибрана категорія */
  initialCategory?: string;
  /** Опціональне ручне перевизначення кількості статей */
  perPage?: number;
  /** Опціональне ручне перевизначення показу фільтрів */
  showFilters?: boolean;
  /** Опціональне ручне перевизначення показу пагінації */
  showPagination?: boolean;
}

function useResponsivePerPage(
  configPerPage: SourceConfig['perPage'],
  fixedPerPage?: number
): number {
  const [responsivePerPage, setResponsivePerPage] = useState<number>(
    configPerPage.mobile
  );

  useEffect(() => {
    if (fixedPerPage !== undefined) return;

    const desktopQuery = window.matchMedia('(min-width: 1440px)');
    const tabletQuery = window.matchMedia('(min-width: 768px)');

    const updatePerPage = () => {
      if (desktopQuery.matches) {
        setResponsivePerPage(configPerPage.desktop);
      } else if (tabletQuery.matches) {
        setResponsivePerPage(configPerPage.tablet);
      } else {
        setResponsivePerPage(configPerPage.mobile);
      }
    };

    updatePerPage();
    desktopQuery.addEventListener('change', updatePerPage);
    tabletQuery.addEventListener('change', updatePerPage);

    return () => {
      desktopQuery.removeEventListener('change', updatePerPage);
      tabletQuery.removeEventListener('change', updatePerPage);
    };
  }, [configPerPage, fixedPerPage]);

  return fixedPerPage ?? responsivePerPage;
}

export default function HabbitsArticles({
  source = 'articles',
  authorId,
  initialCategory,
  perPage: fixedPerPage,
  showFilters: overrideShowFilters,
  showPagination: overrideShowPagination,
}: HabbitsArticlesProps) {
  const config = ARTICLES_CONFIG[source];
  const showFilters = overrideShowFilters ?? config.showFilters;
  const showPagination = overrideShowPagination ?? config.showPagination;

  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    initialCategory
  );
  const perPage = useResponsivePerPage(config.perPage, fixedPerPage);

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 1000 * 60 * 10,
    enabled: showFilters,
  });

  useEffect(() => {
    if (isCategoriesError) {
      toast.error('Не вдалося завантажити категорії');
    }
  }, [isCategoriesError]);

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: [source, { category: selectedCategory, perPage, authorId }],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      config.fetcher(
        {
          page: pageParam,
          perPage,
          category: selectedCategory,
          authorId,
        },
        signal
      ),
    getNextPageParam: (lastPage) =>
      Number(lastPage.page) < Number(lastPage.totalPages)
        ? Number(lastPage.page) + 1
        : undefined,
  });

  useEffect(() => {
    if (isError) {
      toast.error('Не вдалося завантажити статті. Спробуйте оновити сторінку.');
    }
  }, [isError]);

  const articles = data?.pages.flatMap((page) => page.articles) ?? [];

  return (
    <>
      {showFilters && (
        <CategoriesFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          isLoading={isCategoriesLoading}
        />
      )}

      {isLoading ? (
        <Loader className={css.loader} />
      ) : articles.length === 0 ? (
        <p className={css.statusText}>Статей поки немає.</p>
      ) : (
        <ul className={css.grid} role="list">
          {articles.map((article) => (
            <li key={article._id}>
              <ArticlesCard article={article} />
            </li>
          ))}
        </ul>
      )}

      {!isLoading && showPagination && (
        <Pagination
          hasNextPage={Boolean(hasNextPage)}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={() => fetchNextPage()}
        />
      )}
    </>
  );
}
