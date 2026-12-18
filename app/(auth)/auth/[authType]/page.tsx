import { notFound } from "next/navigation";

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
      </div>
    </div>
  );
}
