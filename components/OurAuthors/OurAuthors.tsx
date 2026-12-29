"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import AuthorCard from "@/components/AuthorCard/AuthorCard";
import Loader from "@/components/Loader/Loader";
import { getAuthors } from "@/lib/api/clientApi";
import css from "./OurAuthors.module.css";

interface OurAuthorsProps {
  limit?: number;
}

export default function OurAuthors({ limit = 4 }: OurAuthorsProps) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["authors", "home", limit],
    queryFn: ({ signal }) => getAuthors(1, limit, signal),
  });
  const authors = data?.users ?? [];

  return (
    <section className={css.section} id="our-authors">
      <div className={css.container}>
        <h2 className={css.title}>Наші Щоденці</h2>

        {isPending && <Loader />}
        {isError && (
          <p className={css.stateText} role="alert">
            Не вдалося завантажити авторів.
          </p>
        )}
        {!isPending && !isError && authors.length === 0 && (
          <p className={css.stateText}>Авторів поки що немає.</p>
        )}
        {!isPending && !isError && authors.length > 0 && (
          <ul className={css.list}>
            {authors.map((author) => (
              <li key={author._id} className={css.item}>
                <AuthorCard author={author} />
              </li>
            ))}
          </ul>
        )}

        <div className={css.actionWrap}>
          <Link href="/authors" className={css.allBtn}>
            Переглянути всі
          </Link>
        </div>
      </div>
    </section>
  );
}
