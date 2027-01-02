"use client";

import css from "./AuthNavigation.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/authStore";
import { logout } from "@/lib/api/clientApi";
import { clearPrivateQueries } from "@/lib/query/privateCache";
import Image from "next/image";
import { useEffect, useState } from "react";
import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";

export default function AuthNavigation() {
  const router = useRouter();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const { isAuthenticated, user, status } = useAuthStore();
  const clearIsAuthenticated = useAuthStore(
    (state) => state.clearIsAuthenticated,
  );

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (!isMenuOpen) return;

    const desktop = window.matchMedia("(min-width: 1312px)");
    const handleResize = () => {
      if (desktop.matches) setIsMenuOpen(false);
    };

    desktop.addEventListener("change", handleResize);
    return () => desktop.removeEventListener("change", handleResize);
  }, [isMenuOpen]);

  const handleOpenLogoutModal = () => {
    setLogoutError(null);
    setIsLogoutModalOpen(true);
  };

  const handleCloseLogoutModal = () => {
    if (isLoggingOut) return;

    setIsLogoutModalOpen(false);
    setLogoutError(null);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      const result = await logout();

      if (result.ok) {
        await clearPrivateQueries();
        clearIsAuthenticated();
        setIsLogoutModalOpen(false);
        setIsMenuOpen(false);
        router.replace("/");
        return;
      }

      setLogoutError(result.message || "Не вдалося вийти з акаунта");
    } catch {
      setLogoutError("Помилка мережі під час виходу");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <div>
      <ConfirmModal
        isOpen={isLogoutModalOpen}
        title="Ви точно хочете вийти?"
        description="Ми будемо сумувати за вами!"
        confirmText="Вийти"
        cancelText="Відмінити"
        errorMessage={logoutError}
        isLoading={isLoggingOut}
        onConfirm={handleLogout}
        onCancel={handleCloseLogoutModal}
      />
      <div className={css.wrapper}>
        <ul className={css.list}>
          <li className={css.item}>
            <Link href="/" className={css.link}>
              Головна
            </Link>
          </li>
          <li className={css.item}>
            <Link href="/articles" className={css.link}>
              Статті
            </Link>
          </li>
          <li className={css.item}>
            <Link href="/authors" className={css.link}>
              Щоденці
            </Link>
          </li>
          {isAuthenticated && (
            <li className={css.item}>
              <Link href="/profile" className={css.link}>
                Мій Профіль
              </Link>
            </li>
          )}
        </ul>

        {status === "checking" ? null : isAuthenticated ? (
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
              <button className={css.logout} onClick={handleOpenLogoutModal}>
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
        {isAuthenticated && (
          <div className={css.postBtn}>
            <Link href="/new-article" className={css.button}>
              Опублікувати статтю
            </Link>
          </div>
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

      {isMenuOpen && (
        <nav className={css.burgerNav} id="mobile-navigation">
          <div className="container">
            <div className={css.burgerHead}>
              <Link href="/" className={css.logo} onClick={closeMenu}>
                <svg width="126" height="36">
                  <use href="/sprite.svg#logo"></use>
                </svg>
              </Link>

              <button
                className={css.burger}
                onClick={closeMenu}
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
                <Link href="/" className={css.link} onClick={closeMenu}>
                  Головна
                </Link>
              </li>
              <li className={css.item}>
                <Link href="/articles" className={css.link} onClick={closeMenu}>
                  Статті
                </Link>
              </li>
              <li className={css.item}>
                <Link href="/authors" className={css.link} onClick={closeMenu}>
                  Щоденці
                </Link>
              </li>

              {isAuthenticated && (
                <li className={css.item}>
                  <Link
                    href="/profile"
                    className={css.link}
                    onClick={closeMenu}
                  >
                    Мій Профіль
                  </Link>
                </li>
              )}
            </ul>
            <div className={css.burgerAuthNav}>
              {status === "checking" ? null : isAuthenticated ? (
                <>
                  <Link
                    href="/new-article"
                    className={css.button}
                    onClick={closeMenu}
                  >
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
                    <button
                      className={css.logout}
                      onClick={handleOpenLogoutModal}
                    >
                      <svg width="24" height="24" aria-label="logout user">
                        <use href="/sprite.svg#logout"></use>
                      </svg>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    className={css.signInBtn}
                    onClick={closeMenu}
                  >
                    Вхід
                  </Link>
                  <Link
                    href="/auth/register"
                    className={css.button}
                    onClick={closeMenu}
                  >
                    Реєстрація
                  </Link>{" "}
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
