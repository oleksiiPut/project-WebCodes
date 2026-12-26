"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import Modal from "@/components/Modal/Modal";
import { addSavedArticle, removeSavedArticle } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import styles from "./SaveArticleAction.module.css";

function getSaveErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    if (error.response?.status === 401) {
      return "Увійдіть, щоб зберегти статтю";
    }
    if (error.response?.status === 404) {
      return "Статтю не знайдено";
    }
  }
  return "Не вдалося змінити збереження статті. Спробуйте ще раз.";
}

export default function SaveArticleAction({
  articleId,
}: {
  articleId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const queryClient = useQueryClient();
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const isSaved = user?.savedArticles?.includes(articleId) ?? false;

  async function handleClick() {
    if (authStatus === "guest") {
      setIsOpen(true);
      return;
    }

    if (authStatus !== "authenticated" || !user || isSaving) {
      return;
    }

    setIsSaving(true);
    try {
      const result = isSaved
        ? await removeSavedArticle(articleId)
        : await addSavedArticle(articleId);
      const currentAuth = useAuthStore.getState();
      if (currentAuth.status === "authenticated" && currentAuth.user === user) {
        currentAuth.setUser({
          ...currentAuth.user,
          savedArticles: result.savedArticles,
        });
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["savedArticles"] }),
        queryClient.invalidateQueries({ queryKey: ["articles", "popular"] }),
      ]);
      toast.success(
        isSaved ? "Статтю видалено зі збережених" : "Статтю збережено",
      );
    } catch (error) {
      console.error("Не вдалося змінити збереження статті:", error);
      toast.error(getSaveErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="button-primary"
        disabled={authStatus === "checking" || authStatus === "error" || isSaving}
        onClick={handleClick}
        aria-pressed={isSaved}
      >
        {isSaving
          ? "Зачекайте..."
          : isSaved
            ? "Видалити зі збережених"
            : "Зберегти"}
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
