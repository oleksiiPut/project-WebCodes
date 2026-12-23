import css from './Pagination.module.css';

interface PaginationProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
}

export default function Pagination({
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: PaginationProps) {
  if (!hasNextPage) return null;

  return (
    <div className={css.wrapper}>
      <button
        type="button"
        className={`button-primary ${css.loadMoreBtn}`}
        disabled={isFetchingNextPage}
        onClick={onLoadMore}
      >
        {isFetchingNextPage ? 'Завантаження...' : 'Показати ще'}
      </button>
    </div>
  );
}