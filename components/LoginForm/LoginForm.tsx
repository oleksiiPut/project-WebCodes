"use client";

import { Formik, Form, Field, ErrorMessage, type FormikHelpers } from "formik";
import * as Yup from "yup";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { login } from "@/lib/api/clientApi";
import { clearPrivateQueries } from "@/lib/query/privateCache";
import { useAuthStore } from "@/lib/store/authStore";
import type { LoginRequest } from "@/types/user";
import Loader from "@/components/Loader/Loader";
import css from "./LoginForm.module.css";

const validationSchema = Yup.object({
  email: Yup.string()
    .trim()
    .email("Некоректна пошта")
    .max(64, "Максимум 64 символи")
    .required("Вкажіть пошту"),
  password: Yup.string()
    .min(8, "Мінімум 8 символів")
    .max(128, "Максимум 128 символів")
    .required("Вкажіть пароль"),
});

const initialValues: LoginRequest = { email: "", password: "" };

function getErrorMessage(error: unknown) {
  if (isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 401 || status === 403) return "Неправильна пошта або пароль";
    if (status === 400) return "Перевірте правильність введених даних";
    if (!error.response) return "Немає зв'язку з сервером";
  }
  return "Не вдалося увійти. Спробуйте пізніше";
}

export default function LoginForm() {
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);

  async function handleSubmit(
    values: LoginRequest,
    actions: FormikHelpers<LoginRequest>,
  ) {
    try {
      const user = await login({
        email: values.email.trim(),
        password: values.password,
      });
      await clearPrivateQueries();
      setUser(user);
      router.replace("/profile");
      toast.success("Вхід успішний!");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      actions.setSubmitting(false);
    }
  }

  return (
    <>
      <p className={css.subtitle}>Раді знову бачити ефективну людину!</p>
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, touched, isSubmitting }) => (
          <Form className={css.form} method="post" noValidate>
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
                autoComplete="current-password"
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
              {isSubmitting ? "Зачекайте..." : "Увійти"}
            </button>
            {isSubmitting && <Loader />}
          </Form>
        )}
      </Formik>
      <p className={css.switch}>
        Немає акаунту?{" "}
        <Link href="/auth/register" className={css.switchLink}>
          Зареєструватись
        </Link>
      </p>
    </>
  );
}
