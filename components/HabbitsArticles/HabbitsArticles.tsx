

/*'use client';

import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getArticles, getCategories } from '@/lib/api/clientApi';
import CategoriesFilter from '@/components/CategoriesFilter/CategoriesFilter';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import Pagination from '@/components/Pagination/Pagination';
import css from './HabbitsArticles.module.css';

interface HabbitsArticlesProps {
  /** Фіксована кількість статей на сторінку (якщо не передано — 9 на desktop, 8 на mobile/tablet) 
  perPage?: number;
  /** Сортування: за популярністю  
  type?: 'popular' ;
  /** Показувати панель фільтрів категорій (за замовчуванням true) 
  showFilters?: boolean;
  /** Початкова вибрана категорія 
  initialCategory?: string;
}

function useResponsivePerPage(fixedPerPage?: number): number {
  const [responsivePerPage, setResponsivePerPage] = useState<number>(8);

  useEffect(() => {
    if (fixedPerPage !== undefined) return;

    const mediaQuery = window.matchMedia('(min-width: 1440px)');
    const updatePerPage = () => setResponsivePerPage(mediaQuery.matches ? 9 : 8);

    updatePerPage();
    mediaQuery.addEventListener('change', updatePerPage);
    return () => mediaQuery.removeEventListener('change', updatePerPage);
  }, [fixedPerPage]);

  return fixedPerPage ?? responsivePerPage;
}

export default function HabbitsArticles({
  perPage: fixedPerPage,
  type,
  showFilters = true,
  initialCategory,
}: HabbitsArticlesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    initialCategory
  );
  const perPage = useResponsivePerPage(fixedPerPage);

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
    queryKey: ['articles', { category: selectedCategory, perPage, type }],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getArticles(
        {
          page: pageParam,
          perPage,
          category: selectedCategory,
          type,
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
        <p className={css.statusText}>Завантаження статей...</p>
      ) : articles.length === 0 ? (
        <p className={css.statusText}>У цій категорії поки немає статей.</p>
      ) : (
        <ul className={css.grid} role="list">
          {articles.map((article) => (
            <li key={article._id}>
              <ArticlesCard article={article} />
            </li>
          ))}
        </ul>
      )}

      <Pagination
        hasNextPage={Boolean(hasNextPage)}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => fetchNextPage()}
      />
    </>
  );
}*/

'use client';

import { useEffect, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getArticles, getCategories } from '@/lib/api/clientApi';
import { ArticlesResponse, GetArticlesParams } from '@/types/article';
import CategoriesFilter from '@/components/CategoriesFilter/CategoriesFilter';
import ArticlesCard from '@/components/ArticlesCard/ArticlesCard';
import Pagination from '@/components/Pagination/Pagination';
import Loader from '@/components/Loader/Loader';
import css from './HabbitsArticles.module.css';

interface HabbitsArticlesProps {
  /** Фіксована кількість статей (якщо не передано — 9 на desktop, 8 на mobile/tablet) */
  perPage?: number;
  /** Сортування за популярністю */
  type?: 'popular';
  /** Показувати фільтри категорій */
  showFilters?: boolean;
  /** Початкова вибрана категорія */
  initialCategory?: string;
  /** Кастомна функція запиту (наприклад, для статей конкретного автора або збережених) */
  fetchArticles?: (
    params: GetArticlesParams,
    signal?: AbortSignal
  ) => Promise<ArticlesResponse>;
  /** Унікальний префікс для кешу TanStack Query, щоб не змішувати різні списки */
  queryKeyPrefix?: string;

  /*
<PageTitle>Профіль автора</PageTitle>
      <HabbitsArticles showFilters={false} perPage={6} queryKeyPrefix="saved-articles"
        fetchArticles={({ page, perPage }) =>getSavedArticles(page, perPage)}

  */
}

function useResponsivePerPage(fixedPerPage?: number): number {
  const [responsivePerPage, setResponsivePerPage] = useState<number>(8);

  useEffect(() => {
    if (fixedPerPage !== undefined) return;

    const mediaQuery = window.matchMedia('(min-width: 1440px)');
    const updatePerPage = () => setResponsivePerPage(mediaQuery.matches ? 9 : 8);

    updatePerPage();
    mediaQuery.addEventListener('change', updatePerPage);
    return () => mediaQuery.removeEventListener('change', updatePerPage);
  }, [fixedPerPage]);

  return fixedPerPage ?? responsivePerPage;
}

export default function HabbitsArticles({
  perPage: fixedPerPage,
  type,
  showFilters = true,
  initialCategory,
  fetchArticles = getArticles,
  queryKeyPrefix = 'articles',
}: HabbitsArticlesProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    initialCategory
  );
  const perPage = useResponsivePerPage(fixedPerPage);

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
    queryKey: [queryKeyPrefix, { category: selectedCategory, perPage, type }],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetchArticles(
        {
          page: pageParam,
          perPage,
          category: selectedCategory,
          type,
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
    {!isLoading && (
      <Pagination
        hasNextPage={Boolean(hasNextPage)}
        isFetchingNextPage={isFetchingNextPage}
        onLoadMore={() => fetchNextPage()}
        />
        )}
    </>
  );
}