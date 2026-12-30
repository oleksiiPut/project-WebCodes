"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ArticleDetails from "@/components/ArticleDetails/ArticleDetails";
import Loader from "@/components/Loader/Loader";
import Popular from "@/components/Popular/Popular";
import {
  ArticleApiError,
  getArticleById,
} from "@/lib/api/clientApi";
import type { ArticleDetailsData } from "@/types/articleDetails";
import styles from "./ArticlePage.module.css";

type State =
  | { status: "loading" }
  | { status: "success"; article: ArticleDetailsData }
  | { status: "not-found" }
  | { status: "error" };

export default function ArticlePage({ articleId }: { articleId: string }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    requestKey: string;
    state: State;
  } | null>(null);
  const requestKey = `${articleId}:${attempt}`;
  const state =
    result?.requestKey === requestKey
      ? result.state
      : { status: "loading" as const };

  useEffect(() => {
    const controller = new AbortController();

    getArticleById(articleId, controller.signal)
      .then((article) =>
        setResult({
          requestKey,
          state: { status: "success", article },
        }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Не вдалося завантажити статтю:", error);
        if (
          error instanceof ArticleApiError &&
          (error.status === 400 || error.status === 404)
        ) {
          setResult({ requestKey, state: { status: "not-found" } });
          return;
        }
        setResult({ requestKey, state: { status: "error" } });
      });

    return () => controller.abort();
  }, [articleId, attempt, requestKey]);

  if (state.status === "loading") {
    return <Loader className="container" />;
  }

  if (state.status === "success") {
    return (
      <>
        <ArticleDetails article={state.article} />
        <Popular
          title="Популярні історії"
          desktopPerPage={3}
          tabletPerPage={2}
          mobilePerPage={3}
          articleId={state.article._id}
        />
      </>
    );
  }

  if (state.status === "not-found") {
    return (
      <section className={`${styles.state} container`} role="alert">
        <h1>Статтю не знайдено</h1>
        <Link href="/" className="button-secondary">
          На головну
        </Link>
      </section>
    );
  }

  return (
    <section className={`${styles.state} container`} role="alert">
      <h1>Не вдалося завантажити статтю</h1>
      <p>Перевірте з’єднання та спробуйте ще раз.</p>
      <button
        type="button"
        className="button-primary"
        onClick={() => setAttempt((value) => value + 1)}
      >
        Спробувати ще раз
      </button>
    </section>
  );
}
