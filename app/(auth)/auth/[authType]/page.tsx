import { notFound } from "next/navigation";
import RegistrationForm from "@/components/RegistrationForm/RegistrationForm";
import LoginForm from "@/components/LoginForm/LoginForm";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ authType: "login" }, { authType: "register" }];
}

export default async function AuthPage({
  params,
}: {
  params: Promise<{ authType: string }>;
}) {
  const { authType } = await params;
  if (authType !== "login" && authType !== "register") notFound();
  return (
    <div className="container">
      <div className="auth-content">
        <h1 className="display-xl">
          {authType === "login" ? "Вхід" : "Реєстрація"}
        </h1>
        {authType === "register" ? <RegistrationForm /> : <LoginForm />}
      </div>
    </div>
  );
}
