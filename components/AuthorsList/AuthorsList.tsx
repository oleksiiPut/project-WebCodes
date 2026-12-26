import AuthorCard from "@/components/AuthorCard/AuthorCard";
import LoadMoreButton from "@/components/LoadMoreButton/LoadMoreButton";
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
        {authors.map((author, index) => (
          <li key={author._id ?? index} className={css.item}>
            <AuthorCard author={author} />
          </li>
        ))}
      </ul>

      {hasMore && onLoadMore && (
        <div className={css.actions}>
          <LoadMoreButton onClick={onLoadMore} isLoading={isLoadingMore} />
        </div>
      )}
    </div>
  );
}
