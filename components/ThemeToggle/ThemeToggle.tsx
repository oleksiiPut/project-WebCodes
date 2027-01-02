"use client";

import css from "./ThemeToggle.module.css";

export default function ThemeToggle() {
  const handleClick = () => {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";

    root.dataset.theme = nextTheme;

    try {
      localStorage.setItem("theme", nextTheme);
    } catch {
      // Сховище браузера вимкнене: тема діятиме до перезавантаження сторінки.
    }
  };

  return (
    <button
      type="button"
      className={css.toggle}
      onClick={handleClick}
      aria-label="Змінити тему"
      title="Змінити тему"
    >
      <svg
        className={css.icon}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          className={css.moon}
          d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"
        />
        <g className={css.sun}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </g>
      </svg>
    </button>
  );
}
