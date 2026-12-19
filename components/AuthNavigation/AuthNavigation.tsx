'use client';

import css from './AuthNavigation.module.css';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/store/authStore';
import { logout } from '@/lib/api/clientApi';
import Image from 'next/image';

export default function AuthNavigation() {
  const router = useRouter();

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
    <div className={css.wrapper}>
      <ul className={css.list}>
        <li className={css.item}>
          <Link href="/" className={css.link}>
            Головна
          </Link>
        </li>
        <li className={css.item}>
          <Link href="/" className={css.link}>
            Статті
          </Link>
        </li>
        <li className={css.item}>
          <Link href="/" className={css.link}>
            Щоденці
          </Link>
        </li>
        {isAuthenticated ? (
          <li className={css.item}>
            <Link href="/profile" className={css.link}>
              Мій Профіль
            </Link>
          </li>
        ) : (
          ''
        )}
      </ul>

      {isAuthenticated ? (
        <div className={css.authNav}>
          <Link href="/" className={css.button}>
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
              <Link href="/sign-in" className={css.signInBtn}>
                Вхід
              </Link>
            </li>
            <li>
              <Link href="/sign-up" className={css.button}>
                Реєстрація
              </Link>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
