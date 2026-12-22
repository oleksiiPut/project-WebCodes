"use client";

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
      <h2 className={css.title}>{title}</h2>
      {description ? <p className={css.description}>{description}</p> : null}

      {errorMessage ? (
        <p className={css.error} role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className={css.actions}>
        <button
          type="button"
          className={css.cancelButton}
          onClick={handleClose}
          disabled={isLoading}
        >
          {cancelText}
        </button>
        <button
          type="button"
          className={css.confirmButton}
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? "Зачекайте..." : confirmText}
        </button>
      </div>
    </Modal>
  );
}
