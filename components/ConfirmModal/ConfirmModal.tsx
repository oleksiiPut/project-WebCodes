"use client";

import Loader from "@/components/Loader/Loader";
import Modal from "@/components/Modal/Modal";
import css from "./ConfirmModal.module.css";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  errorMessage?: string | null;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  description,
  confirmText = "Вийти",
  cancelText = "Відмінити",
  errorMessage = null,
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const handleClose = () => {
    if (!isLoading) {
      onCancel();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose}>
      <button
        type="button"
        className={css.closeButton}
        onClick={handleClose}
        disabled={isLoading}
        aria-label="Закрити вікно"
      >
        <svg width="24" height="24">
          <use href="/sprite.svg#X" />
        </svg>
      </button>
      <h2 className={css.title}>{title}</h2>
      {description ? <p className={css.description}>{description}</p> : null}

      {errorMessage ? (
        <p className={css.error} role="alert">
          {errorMessage}
        </p>
      ) : null}

      {isLoading ? (
        <Loader />
      ) : (
        <div className={css.actions}>
          <button
            type="button"
            className={css.cancelButton}
            onClick={handleClose}
          >
            {cancelText}
          </button>
          <button
            type="button"
            className={css.confirmButton}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      )}
    </Modal>
  );
}
