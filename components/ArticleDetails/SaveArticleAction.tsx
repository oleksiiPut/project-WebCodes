"use client";

import Link from "next/link";
import { useState } from "react";
import Modal from "@/components/Modal/Modal";
import { useAuthStore } from "@/lib/store/authStore";
import styles from "./SaveArticleAction.module.css";

export default function SaveArticleAction() {
  const [isOpen, setIsOpen] = useState(false);
  const authStatus = useAuthStore((state) => state.status);

  return (
    <>
      <button
        type="button"
        className="button-primary"
        disabled={authStatus !== "guest"}
        onClick={() => setIsOpen(true)}
      >
        Зберегти
      </button>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div className={styles.content}>
          <button
            type="button"
            className={styles.closeButton}
            onClick={() => setIsOpen(false)}
            aria-label="Закрити вікно"
          >
            <svg width="24" height="24" aria-hidden="true">
              <use href="/sprite.svg#X" />
            </svg>
          </button>
          <h2 className={styles.title}>Увійдіть, щоб зберегти статтю</h2>
          <p className={styles.description}>
            Увійдіть до свого акаунта або зареєструйтеся, щоб зберігати статті
            у профілі.
          </p>
          <div className={styles.actions}>
            <Link
              className="button-secondary"
              href="/auth/register"
              onClick={() => setIsOpen(false)}
            >
              Зареєструватися
            </Link>
            <Link
              className="button-primary"
              href="/auth/login"
              onClick={() => setIsOpen(false)}
            >
              Увійти
            </Link>
          </div>
        </div>
      </Modal>
    </>
  );
}
