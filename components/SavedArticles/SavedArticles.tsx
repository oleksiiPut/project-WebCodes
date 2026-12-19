"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getSavedArticles } from "@/lib/api/clientApi";
import MessageNoStories from "@/components/MessageNoStories/MessageNoStories";
import css from "./SavedArticles.module.css";

const PER_PAGE = 6;
export default function SavedArticles() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["savedArticles", page],
    queryFn: () => getSavedArticles(1, PER_PAGE * page),
    placeholderData: keepPreviousData,
  });

  if (isLoading) {
    return <p role="status">Завантаження...</p>;
  }

  if (isError) {
    return <p>Не вдалось завантажити збережені статті</p>;
  }

  if (!data || data.articles.length === 0) {
    return (
      <MessageNoStories
        text="У вас немає збережених статей, мершій збережіть вашу першу статтю"
        buttonText="До статей"
        href="/articles"
      />
    );
  }

  const hasMore = data.articles.length < data.totalItems;

  return (
    <div className={css.wrapper}>
      {/* Тимчасовий список, замінити на картки статей з таски №8 */}
      <ul className={css.list}>
        {data.articles.map((article) => (
          <li key={article._id}>
            <Link href={`/articles/${article._id}`}>{article.title}</Link>
          </li>
        ))}
      </ul>

      {hasMore && (
        <button
          type="button"
          className={`button-primary ${css.loadMore}`}
          onClick={() => setPage(page + 1)}
        >
          {" "}
          Показати ще
        </button>
      )}
    </div>
  );
}
