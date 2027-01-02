import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RegistrationForm from "@/components/RegistrationForm/RegistrationForm";
import LoginForm from "@/components/LoginForm/LoginForm";

export const dynamicParams = false;

export function generateStaticParams() {
  return [{ authType: "login" }, { authType: "register" }];
}

type Props = { params: Promise<{ authType: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { authType } = await params;
  return {
    title: authType === "login" ? "Вхід | Щоденці" : "Реєстрація | Щоденці",
  };
}

export default async function AuthPage({ params }: Props) {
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
