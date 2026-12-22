'use client';

import css from './AuthNavigation.module.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/authStore';
import { logout } from '@/lib/api/clientApi';
import Image from 'next/image';
import { useState } from 'react';

export default function AuthNavigation() {
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const { isAuthenticated, user } = useAuthStore();
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated
  );

  const handleLogout = async () => {
    await logout();
    clearIsAuthenticated();
    router.push('/HomePage');
  };

  return (
    <div>
      <div className={css.wrapper}>
        <ul className={css.list}>
          <li className={css.item}>
            <Link href="/HomePage" className={css.link}>
              Головна
            </Link>
          </li>
          <li className={css.item}>
            <Link href="/Popular" className={css.link}>
              Статті
            </Link>
          </li>
          <li className={css.item}>
            <Link href="/OurAuthors" className={css.link}>
              Щоденці
            </Link>
          </li>
          {isAuthenticated ? (
            <li className={css.item}>
              <Link href="/ProfilePage" className={css.link}>
                Мій Профіль
              </Link>
            </li>
          ) : (
            ''
          )}
        </ul>

        {isAuthenticated ? (
          <div className={css.authNav}>
            <Link href="/new-article" className={css.button}>
              Опублікувати статтю
            </Link>
            <div className={css.avatarNavigation}>
              <div className={css.avatarWrapper}>
                <div className={css.avatar}>
                  {user?.avatarUrl ? (
                    <Image
                      width="32"
                      height="32"
                      alt="user avatar"
                      aria-label="user avatar"
                      src={user?.avatarUrl}
                      className={css.avatarImage}
                    ></Image>
                  ) : (
                    <svg width="32" height="32" className={css.avatarSvg}>
                      <use href="/sprite.svg#avatar"></use>
                    </svg>
                  )}
                </div>
                <p className={css.name}>{user?.name}</p>
              </div>
              <button className={css.logout} onClick={handleLogout}>
                <svg width="24" height="24" aria-label="logout user">
                  <use href="/sprite.svg#logout"></use>
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div className={css.authNav}>
            <ul className={css.signList}>
              <li>
                <Link href="/auth/login" className={css.signInBtn}>
                  Вхід
                </Link>
              </li>
              <li>
                <Link href="/auth/register" className={css.button}>
                  Реєстрація
                </Link>
              </li>
            </ul>
          </div>
        )}
      </div>

      <div className={css.tabletNav}>
        {isAuthenticated ? (
          <div className={css.postBtn}>
            <Link href="/new-article" className={css.button}>
              Опублікувати статтю
            </Link>
          </div>
        ) : (
          ''
        )}
        <button
          className={css.burger}
          onClick={() => setIsMenuOpen(true)}
          type="button"
          aria-label="Відкрити меню"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
        >
          <svg width="24" height="24">
            <use href="/sprite.svg#menu"></use>
          </svg>
        </button>
      </div>

      {isMenuOpen ? (
        <nav className={css.burgerNav} id="mobile-navigation">
          <div className="container">
            <div className={css.burgerHead}>
              <Link href="/HomePage" className={css.logo}>
                <svg width="126" height="36">
                  <use href="/sprite.svg#logo"></use>
                </svg>
              </Link>

              <button
                className={css.burger}
                onClick={() => setIsMenuOpen(false)}
                type="button"
                aria-label="Закрити меню"
                aria-expanded={isMenuOpen}
                aria-controls="mobile-navigation"
              >
                <svg width="24" height="24">
                  <use href="/sprite.svg#X"></use>
                </svg>
              </button>
            </div>
            <ul className={css.burgerList}>
              <li className={css.item}>
                <Link href="/HomePage" className={css.link}>
                  Головна
                </Link>
              </li>
              <li className={css.item}>
                <Link href="/Popular" className={css.link}>
                  Статті
                </Link>
              </li>
              <li className={css.item}>
                <Link href="/OurAuthors" className={css.link}>
                  Щоденці
                </Link>
              </li>

              {isAuthenticated ? (
                <li className={css.item}>
                  <Link href="/ProfilePage" className={css.link}>
                    Мій Профіль
                  </Link>
                </li>
              ) : (
                ''
              )}
            </ul>
            <div className={css.burgerAuthNav}>
              {isAuthenticated ? (
                <>
                  <Link href="/new-article" className={css.button}>
                    Опублікувати статтю
                  </Link>

                  <div className={css.avatarNavigation}>
                    <div className={css.avatarWrapper}>
                      <div className={css.avatar}>
                        {user?.avatarUrl ? (
                          <Image
                            width="32"
                            height="32"
                            alt="user avatar"
                            aria-label="user avatar"
                            src={user?.avatarUrl}
                            className={css.avatarImage}
                          ></Image>
                        ) : (
                          <svg width="32" height="32" className={css.avatarSvg}>
                            <use href="/sprite.svg#avatar"></use>
                          </svg>
                        )}
                      </div>
                      <p className={css.name}>{user?.name}</p>
                    </div>
                    <button className={css.logout} onClick={handleLogout}>
                      <svg width="24" height="24" aria-label="logout user">
                        <use href="/sprite.svg#logout"></use>
                      </svg>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link href="/auth/login" className={css.signInBtn}>
                    Вхід
                  </Link>
                  <Link href="/auth/register" className={css.button}>
                    Реєстрація
                  </Link>{' '}
                </>
              )}
            </div>
          </div>
        </nav>
      ) : (
        ''
      )}
    </div>
  );
}
