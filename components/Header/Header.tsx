import Link from 'next/link';
import css from './Header.module.css';
import AuthNavigation from '../AuthNavigation/AuthNavigation';
import ThemeToggle from '../ThemeToggle/ThemeToggle';

export default function Header() {
  return (
    <header className={css.header}>
      <div className="container">
        <nav className={css.navigation}>
          <Link href="/" className={css.logo}>
            <svg width="126" height="36">
              <use href="/sprite.svg#logo"></use>
            </svg>
          </Link>

          <ThemeToggle />
          <AuthNavigation />
        </nav>
      </div>
    </header>
  );
}
