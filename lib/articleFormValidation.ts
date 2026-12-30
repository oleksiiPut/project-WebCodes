import * as Yup from "yup";

export const MAX_IMAGE_SIZE = 1024 * 1024;

export interface ArticleFormValues {
  img: File | null;
  title: string;
  article: string;
  category: string;
}

// The backend accepts MongoDB ObjectIds only.
export function isCategoryId(value: string) {
  return /^[a-f\d]{24}$/i.test(value);
}

export const coverSchema = Yup.mixed<File>()
  .required("Завантажте обкладинку статті")
  .test(
    "file",
    "Оберіть файл зображення",
    (file) =>
      !file ||
      (file instanceof File && file.type.startsWith("image/") && file.size > 0),
  )
  .test(
    "size",
    "Розмір фото не повинен перевищувати 1 МБ",
    (file) => !file || file.size <= MAX_IMAGE_SIZE,
  );

export const articleFormSchema = Yup.object({
  img: coverSchema,
  title: Yup.string()
    .trim()
    .required("Введіть заголовок")
    .min(2, "Заголовок має містити щонайменше 2 символи")
    .max(40, "Заголовок має містити не більше 40 символів"),
  category: Yup.string()
    .required("Оберіть категорію")
    .test(
      "id",
      "Оберіть дійсну категорію",
      (value) => !value || isCategoryId(value),
    ),
  article: Yup.string()
    .trim()
    .required("Введіть текст статті")
    .min(12, "Текст має містити щонайменше 12 символів")
    .max(3000, "Текст має містити не більше 3000 символів"),
});
