"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useFormik } from "formik";
import { isAxiosError } from "axios";
import Image from "next/image";
import toast from "react-hot-toast";
import Loader from "@/components/Loader/Loader";
import { createArticle, getCategories } from "@/lib/api/clientApi";
import {
  articleFormSchema,
  coverSchema,
  isCategoryId,
  type ArticleFormValues,
} from "@/lib/articleFormValidation";
import styles from "./CreateArticleForm.module.css";

const initialValues: ArticleFormValues = {
  img: null,
  title: "",
  category: "",
  article: "",
};

export default function CreateArticleForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [published, setPublished] = useState(false);
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: async ({ signal }) => {
      const items = await getCategories(signal);
      if (
        !Array.isArray(items) ||
        !items.every(
          (item) => typeof item?._id === "string" && typeof item?.name === "string",
        )
      ) {
        throw new Error("Некоректний список категорій");
      }
      return items;
    },
    retry: 1,
  });

  useEffect(() => {
    if (categories.isError) {
      toast.error("Не вдалося завантажити категорії", {
        id: "create-article-categories",
      });
    } else if (categories.isSuccess) {
      toast.dismiss("create-article-categories");
    }
  }, [categories.isError, categories.isSuccess]);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const form = useFormik<ArticleFormValues>({
    initialValues,
    validationSchema: articleFormSchema,
    validateOnMount: true,
    onSubmit: async (values) => {
      if (published) return;
      setSubmitError("");
      if (
        !values.img ||
        !categories.data?.some(({ _id }) => _id === values.category)
      ) {
        const message = "Перевірте обкладинку та категорію";
        setSubmitError(message);
        toast.error(message);
        return;
      }

      const payload = new FormData();
      payload.append("img", values.img);
      payload.append("title", values.title.trim());
      payload.append("category", values.category);
      payload.append("article", values.article.trim());

      let id: string | null;
      try {
        id = await createArticle(payload);
      } catch (error) {
        const status = isAxiosError(error) ? error.response?.status : undefined;
        const message = isAxiosError(error)
          ? error.response?.data?.message
          : undefined;
        const text =
          status === 401
            ? "Сесія завершилася. Увійдіть знову."
            : typeof message === "string" && message
              ? message
              : "Не вдалося зберегти статтю. Спробуйте ще раз.";
        setSubmitError(text);
        toast.error(text);
        return;
      }

      setPublished(true);
      // Refresh lists after successful creation, not the whole query cache.
      void queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
          [
            "articles",
            "ownArticles",
            "myArticles",
            "my",
            "userArticles",
            "authorArticles",
            "authors",
          ].includes(String(queryKey[0])),
      });
      if (!id) {
        const message =
          "Статтю надіслано, але сервер не повернув її ID. Перевірте «Мої статті» у профілі.";
        setSubmitError(message);
        toast.error(message);
        return;
      }

      toast.success("Статтю успішно збережено");
      router.push(`/articles/${encodeURIComponent(id)}`);
    },
  });

  const errorFor = (name: keyof ArticleFormValues) =>
    form.touched[name] ? form.errors[name] : undefined;

  const selectImage = (file: File) => {
    void form.setFieldTouched("img", true, false);
    void form.setFieldValue("img", file);
    setPreview(coverSchema.isValidSync(file) ? URL.createObjectURL(file) : "");
    setSubmitError("");
  };

  const validCategory = !!categories.data?.some(
    ({ _id }) => isCategoryId(_id) && _id === form.values.category,
  );
  const canSubmit =
    form.dirty &&
    form.isValid &&
    !form.isValidating &&
    !!form.values.img &&
    !!preview &&
    validCategory &&
    !categories.isError &&
    !form.isSubmitting &&
    !published;

  return (
    <form
      className={styles.form}
      onSubmit={form.handleSubmit}
      noValidate
      aria-busy={form.isSubmitting}
    >
      <fieldset
        className={styles.fields}
        disabled={form.isSubmitting || published}
      >
        <div className={styles.group}>
          <label htmlFor="article-img">Обкладинка статті</label>
          <div className={styles.cover}>
            {preview ? (
              <Image
                src={preview}
                alt="Попередній перегляд обкладинки"
                fill
                unoptimized
                sizes="(max-width: 767px) 335px, (max-width: 1439px) 704px, 864px"
                className={styles.image}
                onError={() => {
                  setPreview("");
                  void form.setFieldValue("img", null, false);
                  form.setFieldError(
                    "img",
                    "Не вдалося відкрити зображення. Оберіть інше фото.",
                  );
                }}
              />
            ) : (
              <svg
                className={styles.placeholder}
                viewBox="0 0 96 76"
                aria-hidden="true"
              >
                <rect width="96" height="76" rx="8" fill="#b7b7b7" />
                <circle cx="36" cy="21" r="7" fill="#ddd" />
                <path d="M14 62 35 37 47 49 61 29 82 62Z" fill="#ddd" />
              </svg>
            )}
          </div>
          <input
            ref={fileInput}
            id="article-img"
            type="file"
            accept="image/*"
            className={styles.file}
            tabIndex={-1}
            aria-invalid={!!errorFor("img")}
            aria-describedby={errorFor("img") ? "article-img-error" : undefined}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (file) selectImage(file);
              // Allow choosing the same file again after a validation error.
              event.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            className={`button-secondary ${styles.upload}`}
            onClick={() => fileInput.current?.click()}
            aria-describedby={errorFor("img") ? "article-img-error" : undefined}
          >
            Завантажити фото
          </button>
          {errorFor("img") && (
            <p id="article-img-error" className="field-error" role="alert">
              {errorFor("img")}
            </p>
          )}
        </div>

        <div className={styles.group}>
          <label htmlFor="article-title">Заголовок</label>
          <textarea
            id="article-title"
            rows={1}
            className={`field ${styles.title}`}
            placeholder="Введіть заголовок історії"
            {...form.getFieldProps("title")}
            required
            aria-invalid={!!errorFor("title")}
            aria-describedby={
              errorFor("title") ? "article-title-error" : undefined
            }
          />
          {errorFor("title") && (
            <p id="article-title-error" className="field-error" role="alert">
              {errorFor("title")}
            </p>
          )}
        </div>

        <div className={styles.group}>
          <label htmlFor="article-category">Категорія</label>
          <select
            id="article-category"
            className={`field ${styles.select}`}
            {...form.getFieldProps("category")}
            required
            disabled={
              categories.isPending ||
              categories.isError ||
              !categories.data?.length
            }
            aria-invalid={!!errorFor("category")}
            aria-describedby={
              errorFor("category") ? "article-category-error" : undefined
            }
          >
            <option value="">Категорія</option>
            {categories.data
              ?.filter(({ _id }) => isCategoryId(_id))
              .map(({ _id, name }) => (
                <option key={_id} value={_id}>
                  {name}
                </option>
              ))}
          </select>
          {categories.isFetching && <Loader />}
          {errorFor("category") && (
            <p id="article-category-error" className="field-error" role="alert">
              {errorFor("category")}
            </p>
          )}
          {categories.isError && (
            <p className="field-error" role="alert">
              Не вдалося завантажити категорії.{" "}
              <button
                type="button"
                className={styles.retry}
                onClick={() => void categories.refetch()}
                disabled={categories.isFetching}
              >
                Повторити
              </button>
            </p>
          )}
          {categories.isSuccess &&
            !categories.data.some(({ _id }) => isCategoryId(_id)) && (
              <p className="field-error" role="alert">
                Немає доступних категорій.{" "}
                <button
                  type="button"
                  className={styles.retry}
                  onClick={() => void categories.refetch()}
                >
                  Оновити
                </button>
              </p>
            )}
        </div>

        <div className={styles.group}>
          <label htmlFor="article-text">Текст статті</label>
          <textarea
            id="article-text"
            className={`field ${styles.article}`}
            placeholder="Ваша стаття тут"
            {...form.getFieldProps("article")}
            required
            aria-invalid={!!errorFor("article")}
            aria-describedby={
              errorFor("article") ? "article-text-error" : undefined
            }
          />
          {errorFor("article") && (
            <p id="article-text-error" className="field-error" role="alert">
              {errorFor("article")}
            </p>
          )}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className="button-secondary"
            onClick={() => router.push("/profile")}
          >
            Відмінити
          </button>
          <button
            type="submit"
            className="button-primary"
            disabled={!canSubmit}
          >
            Зберегти
          </button>
        </div>
      </fieldset>
      {form.isSubmitting && <Loader />}
      {submitError && (
        <p className="field-error" role="alert">
          {submitError}
        </p>
      )}
      {published && submitError && (
        <button
          type="button"
          className="button-secondary"
          onClick={() => router.push("/profile")}
        >
          Перейти до профілю
        </button>
      )}
    </form>
  );
}
