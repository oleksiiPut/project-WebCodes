"use client";

import { useEffect, useState } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import AuthorsList from "@/components/AuthorsList/AuthorsList";
import Loader from "@/components/Loader/Loader";
import { getAuthors } from "@/lib/api/clientApi";

export default function AuthorsClient() {
  const [perPage, setPerPage] = useState<number | null>(null);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1440px)");
    const tablet = window.matchMedia("(min-width: 768px)");

    const update = () => setPerPage(desktop.matches ? 12 : tablet.matches ? 9 : 6);
    update();
    desktop.addEventListener("change", update);
    tablet.addEventListener("change", update);

    return () => {
      desktop.removeEventListener("change", update);
      tablet.removeEventListener("change", update);
    };
  }, []);

  const {
    data,
    isPending,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: ["authors", perPage],
    initialPageParam: 1,
    enabled: perPage !== null,
    queryFn: ({ pageParam, signal }) => getAuthors(pageParam, perPage ?? 6, signal),
    getNextPageParam: (lastPage) =>
      lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
  });

  if (perPage === null || isPending) return <Loader />;
  if (isError && !data) return <p role="alert">Не вдалося завантажити авторів.</p>;

  const authors = data?.pages.flatMap((page) => page.users) ?? [];

  return (
    <>
      <AuthorsList
        authors={authors}
        onLoadMore={() => void fetchNextPage()}
        hasMore={hasNextPage}
        isLoadingMore={isFetchingNextPage}
      />
      {isError && <p role="alert">Не вдалося завантажити ще авторів.</p>}
    </>
  );
}
