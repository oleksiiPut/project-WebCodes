"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import ErrorWhileSavingModal from "@/components/ErrorWhileSavingModal/ErrorWhileSavingModal";
import Loader from "@/components/Loader/Loader";
import { addSavedArticle, removeSavedArticle } from "@/lib/api/clientApi";
import { useAuthStore } from "@/lib/store/authStore";
import styles from "./SaveArticleAction.module.css";

interface SaveArticleActionProps {
  articleId: string;
  ownerId?: string;
  editHref?: string;
  variant?: "icon" | "button";
  className?: string;
}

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
  ownerId,
  editHref,
  variant = "button",
  className = "",
}: SaveArticleActionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const queryClient = useQueryClient();
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);

  const currentUserId = user?._id ?? (user as { id?: string } | null)?.id;
  const isOwner = Boolean(
    authStatus === "authenticated" &&
    ownerId &&
    currentUserId &&
    ownerId === currentUserId,
  );

  const isSaved =
    user?.savedArticles?.some((item: string | { _id: string }) =>
      typeof item === "string" ? item === articleId : item._id === articleId,
    ) ?? false;

  if (isOwner && variant === "icon") {
    return (
      <Link
        href={editHref ?? `/articles/${articleId}/edit`}
        className={`${styles.iconButton} ${className}`}
        aria-label="Редагувати статтю"
      >
        <svg
          className={styles.saveIcon}
          width={24}
          height={24}
          aria-hidden="true"
        >
          <use href="/sprite.svg#pen" />
        </svg>
      </Link>
    );
  }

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
      if (currentAuth.status === "authenticated" && currentAuth.user) {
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

  const isDisabled =
    authStatus === "checking" || authStatus === "error" || isSaving;

  return (
    <>
      {variant === "icon" ? (
        <button
          type="button"
          className={`${styles.iconButton} ${isSaved ? styles.iconButtonSaved : ""} ${className}`}
          disabled={isDisabled}
          onClick={handleClick}
          aria-pressed={isSaved}
          aria-label={isSaved ? "Видалити зі збережених" : "Зберегти статтю"}
        >
          {isSaving ? (
            <Loader className={styles.iconLoader} />
          ) : (
            <svg
              className={styles.saveIcon}
              width={24}
              height={24}
              aria-hidden="true"
            >
              <use href="/images/sprite.svg#icon-bookmark" />
            </svg>
          )}
        </button>
      ) : (
        <button
          type="button"
          className={`${isSaved ? "button-secondary" : "button-primary"} ${styles.textButton} ${className}`}
          disabled={isDisabled}
          onClick={handleClick}
          aria-pressed={isSaved}
        >
          {isSaving ? (
            <Loader className={styles.buttonLoader} />
          ) : isSaved ? (
            "Збережено"
          ) : (
            "Зберегти"
          )}
        </button>
      )}

      <ErrorWhileSavingModal isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
