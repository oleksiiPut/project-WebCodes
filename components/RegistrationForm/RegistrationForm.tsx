"use client";

import { Formik, Form, Field, ErrorMessage, type FormikHelpers } from "formik";
import * as Yup from "yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { register } from "@/lib/api/clientApi";
import { clearPrivateQueries } from "@/lib/query/privateCache";
import { useAuthStore } from "@/lib/store/authStore";
import type { RegisterRequest } from "@/types/user";
import Loader from "@/components/Loader/Loader";
import css from "./RegistrationForm.module.css";

const validationSchema = Yup.object({
  name: Yup.string()
    .trim()
    .max(32, "Максимум 32 символи")
    .required("Вкажіть ім'я"),
  email: Yup.string()
    .trim()
    .email("Некоректна пошта")
    .matches(/\.[^\s@.]{2,}$/, "Некоректна пошта")
    .max(64, "Максимум 64 символи")
    .required("Вкажіть пошту"),
  password: Yup.string()
    .min(8, "Мінімум 8 символів")
    .max(128, "Максимум 128 символів")
    .required("Вкажіть пароль"),
});

const initialValues: RegisterRequest = { name: "", email: "", password: "" };

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 409) return "Користувач з такою поштою вже існує";
    if (status === 400) return "Перевірте правильність введених даних";
    if (!error.response) return "Немає зв'язку з сервером";
  }
  return "Не вдалося зареєструватися. Спробуйте пізніше";
}

export default function RegistrationForm() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  async function handleSubmit(
    values: RegisterRequest,
    actions: FormikHelpers<RegisterRequest>,
  ) {
    try {
      const user = await register({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      await clearPrivateQueries();
      setUser(user);
      router.replace("/profile");
      toast.success("Реєстрація успішна!");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      actions.setSubmitting(false);
    }
  }

  return (
    <>
      <p className={css.subtitle}>Покращуємо своє життя разом!</p>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, touched, isSubmitting }) => (
          <Form className={css.form} method="post" noValidate>
            <div className={css.group}>
              <label htmlFor="name">Ім&apos;я та Прізвище*</label>
              <Field
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Ваше ім'я та прізвище"
                className="field"
                aria-invalid={Boolean(errors.name && touched.name)}
                aria-describedby="name-error"
              />
              <ErrorMessage
                name="name"
                component="p"
                id="name-error"
                className={`field-error ${css.error}`}
              />
            </div>

            <div className={css.group}>
              <label htmlFor="email">Пошта*</label>
              <Field
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="hello@example.com"
                className="field"
                aria-invalid={Boolean(errors.email && touched.email)}
                aria-describedby="email-error"
              />
              <ErrorMessage
                name="email"
                component="p"
                id="email-error"
                className={`field-error ${css.error}`}
              />
            </div>

            <div className={css.group}>
              <label htmlFor="password">Пароль*</label>
              <Field
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="********"
                className="field"
                aria-invalid={Boolean(errors.password && touched.password)}
                aria-describedby="password-error"
              />
              <ErrorMessage
                name="password"
                component="p"
                id="password-error"
                className={`field-error ${css.error}`}
              />
            </div>

            <button
              type="submit"
              className={`button-primary ${css.submit}`}
              disabled={isSubmitting}
              aria-busy={isSubmitting}
            >
              {isSubmitting ? "Зачекайте..." : "Зареєструватись"}
            </button>
            {isSubmitting && <Loader />}
          </Form>
        )}
      </Formik>
      <p className={css.switch}>
        Вже є аккаунт?{" "}
        <Link href="/auth/login" className={css.switchLink}>
          Авторизуватись
        </Link>
      </p>
    </>
  );
}
