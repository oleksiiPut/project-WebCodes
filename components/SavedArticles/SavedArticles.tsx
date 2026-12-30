"use client";

import { useState } from "react";
import Loader from "@/components/Loader/Loader";
import ArticlesCard from "@/components/ArticlesCard/ArticlesCard";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getSavedArticles } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore"; 
import MessageNoStories from "@/components/MessageNoStories/MessageNoStories";
import Pagination from "@/components/Pagination/Pagination"; 
import css from "./SavedArticles.module.css";

const PER_PAGE = 6;
export default function SavedArticles() {
  const [page, setPage] = useState(1);
  const userId = useAuthStore((state) => state.user?._id);
  const { data, isLoading, isError, isPlaceholderData } = useQuery({
    queryKey: ["savedArticles", userId, page],
    queryFn: () => getSavedArticles(1, PER_PAGE * page),
    placeholderData: keepPreviousData,
    enabled: Boolean(userId),
  });

  if (!userId || isLoading) {
    return <Loader />;
  }

  if (isError) {
    return <p>Не вдалось завантажити збережені статті</p>;
  }

  if (!data || data.articles.length === 0) {
    return (
      <MessageNoStories
        text="У вас немає збережених статей, мерщій збережіть вашу першу статтю"
        buttonText="До статей"
        href="/articles"
      />
    );
  }

  const hasMore = data.articles.length < data.totalArticles;

  return (
    <div>
      <ul className={css.list}>
        {data.articles.map((article) => (
          <li className={css.item} key={article._id}>
            <ArticlesCard article={article} />
          </li>
        ))}
      </ul>

      <Pagination hasNextPage={hasMore}
        isFetchingNextPage={isPlaceholderData} onLoadMore={() => setPage(page + 1)} 
      />
    </div>
  );
}
