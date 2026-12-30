"use client";

import type { Category } from "@/types/article";
import css from "./CategoryFilter.module.css";

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export default function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryFilterProps) {
  return (
    <>
      <div className={css.mobileFilter}>
        <label htmlFor="category-select" className={css.label}>
          Категорії
        </label>
        <select
          id="category-select"
          value={selectedCategory}
          onChange={(e) => onSelectCategory(e.target.value)}
          className={css.select}
        >
          <option value="">Всі статті</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div
        className={css.wrapper}
        role="group"
        aria-label="Фільтр за категоріями"
      >
        <button
          type="button"
          className={`${css.button} ${selectedCategory === "" ? css.active : ""}`}
          onClick={() => onSelectCategory("")}
        >
          Усі
        </button>

        {categories.map((category) => (
          <button
            key={category._id}
            type="button"
            className={`${css.button} ${
              selectedCategory === category._id ? css.active : ""
            }`}
            onClick={() => onSelectCategory(category._id)}
          >
            {category.name}
          </button>
        ))}
      </div>
    </>
  );
}
