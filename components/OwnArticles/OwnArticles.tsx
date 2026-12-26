"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import MessageNoStories from "@/components/MessageNoStories/MessageNoStories";
import type { Article, ArticlesResponse } from "@/types/article";
import css from "./OwnArticles.module.css";

const PER_PAGE = 12;

export default function OwnArticles() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchArticles(targetPage: number, signal?: AbortSignal) {
    const res = await fetch(
      `/api/users/me/articles?page=${targetPage}&perPage=${PER_PAGE}`,
      { cache: "no-store", signal },
    );

    if (!res.ok) {
      if (res.status === 401) {
        throw new Error("Увійдіть в акаунт, щоб переглянути свої статті.");
      }
      throw new Error("Не вдалося завантажити статті.");
    }

    const data: ArticlesResponse | Article[] = await res.json();
    const list = Array.isArray(data) ? data : (data.articles ?? []);
    const totalPages = Array.isArray(data) ? undefined : data.totalPages;
    const nextHasMore =
      typeof totalPages === "number"
        ? targetPage < totalPages
        : list.length === PER_PAGE;

    return { list, nextHasMore };
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadInitial() {
      try {
        setLoading(true);
        setError(null);
        const { list, nextHasMore } = await fetchArticles(1, controller.signal);
        setArticles(list);
        setPage(1);
        setHasMore(nextHasMore);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Помилка завантаження");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadInitial();
    return () => controller.abort();
  }, []);

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return;
    const nextPage = page + 1;

    try {
      setLoadingMore(true);
      setError(null);
      const { list, nextHasMore } = await fetchArticles(nextPage);
      setArticles((prev) => [...prev, ...list]);
      setPage(nextPage);
      setHasMore(nextHasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Помилка завантаження");
    } finally {
      setLoadingMore(false);
    }
  }

  if (loading) {
    return <p className={css.status}>Завантаження статей...</p>;
  }

  if (error && articles.length === 0) {
    return <p className={css.error}>{error}</p>;
  }

  if (articles.length === 0) {
    return (
      <MessageNoStories
        text="У вас ще немає жодної опублікованої статті"
        buttonText="Написати статтю"
        href="/new-article"
      />
    );
  }

  return (
    <div className={css.wrapper}>
      <ul className={css.list}>
        {articles.map((item) => {
          const coverSrc = item.img || "";
          const authorName = item.ownerId?.name;

          return (
            <li key={item._id} className={css.card}>
              <div className={css.mediaBox}>
                {coverSrc ? (
                  <Image
                    src={coverSrc}
                    alt={item.title}
                    width={335}
                    height={335}
                    className={css.media}
                    unoptimized
                  />
                ) : (
                  <div className={css.mediaFallback} aria-hidden="true" />
                )}
              </div>

              <div className={css.body}>
                {item.category?.name && (
                  <span className={css.category}>{item.category.name}</span>
                )}

                <h3 className={css.title}>{item.title}</h3>
                <p className={css.meta}>
                  {authorName ? `${authorName} ·  ` : ""}
                  {item.date}
                </p>

                <div className={css.actions}>
                  <Link href={`/articles/${item._id}`} className={css.readMore}>
                    Переглянути статтю
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {error && <p className={css.error}>{error}</p>}

      {hasMore && (
        <button
          type="button"
          className={css.loadMore}
          onClick={handleLoadMore}
          disabled={loadingMore}
        >
          {loadingMore ? "Завантаження..." : "Показати ще"}
        </button>
      )}
    </div>
  );
}
