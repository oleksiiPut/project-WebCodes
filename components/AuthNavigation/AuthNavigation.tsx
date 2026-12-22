"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ConfirmModal from "@/components/ConfirmModal/ConfirmModal";
import { useAuthStore } from "@/lib/store/authStore";
import { logout as apiLogout } from "@/lib/api/clientApi";
import css from "./AuthNavigation.module.css";

export const AuthNavigation = () => {
  const router = useRouter();
  const { isAuthenticated, clearIsAuthenticated } = useAuthStore();

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const handleOpenLogoutModal = () => {
    setLogoutError(null);
    setIsLogoutModalOpen(true);
  };

  const handleCloseLogoutModal = () => {
    if (isLoggingOut) return;
    setIsLogoutModalOpen(false);
    setLogoutError(null);
  };

  const handleConfirmLogout = async (): Promise<void> => {
    setIsLoggingOut(true);
    setLogoutError(null);

    try {
      const result = await apiLogout();
      if (result.ok) {
        clearIsAuthenticated();
        setIsLogoutModalOpen(false);
        router.replace("/auth/login");
        router.refresh();
        return;
      }

      setLogoutError("Не вдалося вийти. Спробуйте ще раз.");
    } catch {
      setLogoutError("Помилка мережі під час виходу.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (isAuthenticated) {
    return (
      <>
        <li className={css.navigationItem}>
          <Link href="/profile" prefetch={false} className={css.navigationLink}>
            Профіль
          </Link>
        </li>
        <li className={css.navigationItem}>
          <button
            type="button"
            onClick={handleOpenLogoutModal}
            className={css.logoutButton}
          >
            Вийти
          </button>
        </li>

        <ConfirmModal
          isOpen={isLogoutModalOpen}
          title="Ви точно хочете вийти?"
          description="Ми будемо сумувати за вами!"
          confirmText="Вийти"
          cancelText="Відмінити"
          errorMessage={logoutError}
          isLoading={isLoggingOut}
          onConfirm={handleConfirmLogout}
          onCancel={handleCloseLogoutModal}
        />
      </>
    );
  }

  return (
    <>
      <li className={css.navigationItem}>
        <Link
          href="/auth/login"
          prefetch={false}
          className={css.navigationLink}
        >
          Вхід
        </Link>
      </li>
      <li className={css.navigationItem}>
        <Link
          href="/auth/register"
          prefetch={false}
          className={css.registerLink}
        >
          Реєстрація
        </Link>
      </li>
    </>
  );
};
