"use client";
import { redirect } from "next/navigation";
import { useAuthStore } from "@/lib/store/authStore";
import type { ReactNode } from "react";
export default function PrivateLayout({ children }: { children: ReactNode }) {
  const status = useAuthStore((s) => s.status);
  if (status === "checking") return <p role="status">Перевіряємо сесію…</p>;
  if (status === "guest") redirect("/auth/login");
  if (status === "error")
    return <p role="alert">Не вдалося перевірити сесію. Онови сторінку.</p>;
  return <>{children}</>;
}
