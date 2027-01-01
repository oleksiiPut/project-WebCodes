"use client";

import Link from "next/link";
import Modal from "@/components/Modal/Modal";
import styles from "./ErrorWhileSavingModal.module.css";

interface ErrorWhileSavingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ErrorWhileSavingModal({
  isOpen,
  onClose,
}: ErrorWhileSavingModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={styles.content}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрити вікно"
        >
          <svg width="24" height="24" aria-hidden="true">
            <use href="/sprite.svg#X" />
          </svg>
        </button>
        <h2 className={styles.title}>Помилка при збереженні</h2>
        <p className={styles.description}>
          Щоб зберегти статтю, вам потрібно увійти, якщо вже маєте обліковий
          запис, або зареєструватися.
        </p>
        <div className={styles.actions}>
          <Link
            className="button-secondary"
            href="/auth/login"
            onClick={onClose}
          >
            Увійти
          </Link>
          <Link
            className="button-primary"
            href="/auth/register"
            onClick={onClose}
          >
            Зареєструватися
          </Link>
        </div>
      </div>
    </Modal>
  );
}
