import Link from 'next/link';
import css from './Header.module.css';
import AuthNavigation from '../AuthNavigation/AuthNavigation';

export default function Header() {
  return (
    <header className={css.header}>
      <div className="container">
        <nav className={css.navigation}>
          <Link href="/HomePage" className={css.logo}>
            <svg width="126" height="36">
              <use href="/sprite.svg#logo"></use>
            </svg>
          </Link>

          <AuthNavigation />
        </nav>
      </div>
    </header>
  );
}
