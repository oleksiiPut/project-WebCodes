'use client';

import { Category } from '@/types/category';
import css from './CategoriesFilter.module.css';

interface CategoriesFilterProps {
  categories: Category[];
  selectedCategory: string | undefined;
  onSelectCategory: (categoryId: string | undefined) => void;
  isLoading?: boolean;
}

export default function CategoriesFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  isLoading = false,
}: CategoriesFilterProps) {
  return (
    <div className={css.wrapper}>
      {/* Mobile (< 768px): випадаючий список */}
      <div className={css.mobileWrapper}>
        <label htmlFor="category-select" className={css.mobileLabel}>
          Категорії
        </label>
        <div className={css.selectContainer}>
          <select
            id="category-select"
            className={`field ${css.select}`}
            value={selectedCategory ?? ''}
            disabled={isLoading}
            onChange={(e) =>
              onSelectCategory(e.target.value === '' ? undefined : e.target.value)
            }
          >
            <option value="">Всі статті</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          <svg
            className={css.selectArrow}
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Tablet & Desktop (>= 768px): таби */}
      <ul className={css.tabsList} role="list">
        <li>
          <button
            type="button"
            className={`${css.tabBtn} ${
              selectedCategory === undefined ? css.activeTab : ''
            }`.trim()}
            aria-pressed={selectedCategory === undefined}
            onClick={() => onSelectCategory(undefined)}
          >
            Всі статті
          </button>
        </li>
        {categories.map((cat) => {
          const isActive = selectedCategory === cat._id;
          return (
            <li key={cat._id}>
              <button
                type="button"
                className={`${css.tabBtn} ${isActive ? css.activeTab : ''}`.trim()}
                aria-pressed={isActive}
                onClick={() => onSelectCategory(cat._id)}
              >
                {cat.name}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}