import AuthorCard from "@/components/AuthorCard/AuthorCard";
import type { User } from "@/types/user";
import css from "./AuthorsList.module.css";

interface AuthorsListProps {
  authors: User[];
  onLoadMore?: () => void;
  hasMore?: boolean;
  isLoadingMore?: boolean;
}

export default function AuthorsList({
  authors,
  onLoadMore,
  hasMore = false,
  isLoadingMore = false,
}: AuthorsListProps) {
  if (authors.length === 0) {
    return <p className={css.empty}>Авторів поки що немає.</p>;
  }

  return (
    <div className={css.wrapper}>
      <ul className={css.list}>
        {authors.map((author) => (
          <li key={author._id} className={css.item}>
            <AuthorCard author={author} />
          </li>
        ))}
      </ul>

      {hasMore && onLoadMore && (
        <button
          type="button"
          className={css.loadMore}
          onClick={onLoadMore}
          disabled={isLoadingMore}
        >
          {isLoadingMore ? "Завантаження..." : "Показати ще"}
        </button>
      )}
    </div>
  );
}
