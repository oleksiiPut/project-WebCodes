import css from "./LoadMoreButton.module.css";

interface LoadMoreButtonProps {
  onClick: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  label?: string;
}

export default function LoadMoreButton({
  onClick,
  isLoading = false,
  disabled = false,
  label = "Показати ще",
}: LoadMoreButtonProps) {
  return (
    <button
      type="button"
      className={css.button}
      onClick={onClick}
      disabled={disabled || isLoading}
    >
      {isLoading ? "Завантаження..." : label}
    </button>
  );
}
