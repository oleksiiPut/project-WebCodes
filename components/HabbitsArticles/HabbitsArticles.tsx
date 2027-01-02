//виклик <HabbitsArticles  source="articles" /> ('articles','home','saved','author','my','history')
//виклик <HabbitsArticles  source=“author” authorId={authorId} />
//виклик <HabbitsArticles  source=“my” authorId={user._id} />
//для зручності використання HabbitsArticles додала ще два файла: articlesConfig.ts,articlesTable.ts
//файл 'components/HabbitsArticles/articlesTable.ts' - це таблиця налаштування компонента
// для різних сторінок

"use client";

import { useEffect, useState } from "react";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getCategories } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import CategoriesFilter from "@/components/CategoriesFilter/CategoriesFilter";
import ArticlesCard from "@/components/ArticlesCard/ArticlesCard";
import MessageNoStories from "@/components/MessageNoStories/MessageNoStories";
import Pagination from "@/components/Pagination/Pagination";
import Loader from "@/components/Loader/Loader";
import css from "./HabbitsArticles.module.css";

import {
  ARTICLES_CONFIG,
  ArticlesSource,
  PerPageBreakpoints,
} from "./articlesConfig";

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
  { desktop, tablet, mobile }: PerPageBreakpoints,
  fixedPerPage?: number,
): number {
  const [responsivePerPage, setResponsivePerPage] = useState<number>(mobile);

  useEffect(() => {
    if (fixedPerPage !== undefined) return;

    const desktopQuery = window.matchMedia("(min-width: 1440px)");
    const tabletQuery = window.matchMedia("(min-width: 768px)");

    const updatePerPage = () => {
      if (desktopQuery.matches) {
        setResponsivePerPage(desktop);
      } else if (tabletQuery.matches) {
        setResponsivePerPage(tablet);
      } else {
        setResponsivePerPage(mobile);
      }
    };

    updatePerPage();
    desktopQuery.addEventListener("change", updatePerPage);
    tabletQuery.addEventListener("change", updatePerPage);

    return () => {
      desktopQuery.removeEventListener("change", updatePerPage);
      tabletQuery.removeEventListener("change", updatePerPage);
    };
  }, [desktop, tablet, mobile, fixedPerPage]);

  return fixedPerPage ?? responsivePerPage;
}

export default function HabbitsArticles({
  source = "articles",
  authorId,
  initialCategory,
  perPage: fixedPerPage,
  showFilters: overrideShowFilters,
  showPagination: overrideShowPagination,
}: HabbitsArticlesProps) {
  const config = ARTICLES_CONFIG[source];
  const queryRoot = source === "saved" ? "savedArticles" : source;
  const showFilters = overrideShowFilters ?? config.showFilters;
  const showPagination = overrideShowPagination ?? config.showPagination;

  const authStatus = useAuthStore((state) => state.status);
  const sessionVersion = useAuthStore((state) => state.sessionVersion);
  const isPrivateSource = source === "saved" || source === "my";
  const sessionScope = isPrivateSource ? sessionVersion : undefined;

  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    initialCategory,
  );
  const perPage = useResponsivePerPage(config.perPage, fixedPerPage);
  const queryClient = useQueryClient();

  function handleCategoryChange(category: string | undefined) {
    if (category === selectedCategory) return;
    queryClient.removeQueries({
      queryKey: [
        queryRoot,
        { category, perPage, authorId, session: sessionScope },
      ],
      exact: true,
      type: "inactive",
    });
    setSelectedCategory(category);
  }

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 1000 * 60 * 10,
    enabled: showFilters,
  });

  useEffect(() => {
    if (isCategoriesError) {
      toast.error("Не вдалося завантажити категорії");
    }
  }, [isCategoriesError]);

  const isQueryEnabled =
    source === "saved"
      ? authStatus === "authenticated" && Boolean(authorId)
      : source === "my"
        ? authStatus === "authenticated"
        : true;

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: [
      queryRoot,
      { category: selectedCategory, perPage, authorId, session: sessionScope },
    ],
    enabled: isQueryEnabled,
    initialPageParam: 1,
    staleTime: source === "author" ? 30_000 : 0,
    queryFn: ({ pageParam, signal }) =>
      config.fetcher(
        {
          page: pageParam,
          perPage,
          category: selectedCategory,
          authorId,
        },
        signal,
      ),
    getNextPageParam: (lastPage) =>
      Number(lastPage.page) < Number(lastPage.totalPages)
        ? Number(lastPage.page) + 1
        : undefined,
  });

  useEffect(() => {
    if (isError) {
      toast.error("Не вдалося завантажити статті. Спробуйте оновити сторінку.");
    }
  }, [isError]);

  const allArticles = data?.pages.flatMap((page) => page.articles) ?? [];
  const articles =
    source === "saved"
      ? Array.from(
          new Map(
            allArticles.map((article) => [article._id, article]),
          ).values(),
        )
      : allArticles;

  const showInitialLoader =
    isLoading || (isPrivateSource && authStatus === "checking");

  return (
    <>
      {showFilters && (
        <CategoriesFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategoryChange}
          isLoading={isCategoriesLoading}
        />
      )}

      {showInitialLoader ? (
        <Loader className={css.loader} />
      ) : isError && articles.length === 0 ? (
        <p className={css.statusText} role="alert">
          Не вдалося завантажити статті.
        </p>
      ) : articles.length === 0 && source === "saved" ? (
        <MessageNoStories
          text="У вас ще немає збережених статей, мерщій збережіть вашу першу статтю!"
          buttonText="До статей"
          href="/articles"
        />
      ) : articles.length === 0 && source === "my" ? (
        <MessageNoStories
          text="У вас ще немає жодної опублікованої статті"
          buttonText="Написати статтю"
          href="/new-article"
        />
      ) : articles.length === 0 && source === "author" ? (
        <MessageNoStories
          text="Цей користувач ще не публікував статей"
          buttonText="Назад до статей"
        />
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

      {!showInitialLoader && showPagination && (
        <Pagination
          hasNextPage={Boolean(hasNextPage)}
          isFetchingNextPage={isFetchingNextPage}
          onLoadMore={() => fetchNextPage()}
        />
      )}
    </>
  );
}
