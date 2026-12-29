import Link from "next/link";
import Image from "next/image";
import type { PublicAuthor } from "@/types/user";
import css from "./AuthorCard.module.css";

interface AuthorCardProps {
  author: PublicAuthor;
}

export default function AuthorCard({ author }: AuthorCardProps) {
  const initial = author.name?.trim().charAt(0).toUpperCase() || "?";

  return (
    <article className={css.card}>
      <Link
        href={`/authors/${author._id}`}
        className={css.link}
        aria-label={`Переглянути профіль автора ${author.name}`}
      >
        <div className={css.avatarBox}>
          {author.avatarUrl ? (
            <Image
              src={author.avatarUrl}
              alt={author.name}
              width={178}
              height={178}
              className={css.avatar}
              unoptimized
            />
          ) : (
            <span className={css.fallback} aria-hidden="true">
              {initial}
            </span>
          )}
        </div>

        <h3 className={css.name}>{author.name}</h3>
        <span>Статей: {author.articlesAmount}</span>
        <span className={css.action}>Переглянути профіль</span>
      </Link>
    </article>
  );
}
