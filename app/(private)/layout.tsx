"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/authStore";

export default function PrivateLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const status = useAuthStore((s) => s.status);

  useEffect(() => {
    if (status === "guest") {
      router.replace("/auth/login");
    }
  }, [router, status]);

  if (status === "checking") {
    return <p role="status">Перевіряємо сесію…</p>;
  }

  if (status === "guest") {
    return <p role="status">Перенаправляємо на сторінку входу…</p>;
  }

  if (status === "error") {
    return <p role="alert">Не вдалося перевірити сесію. Онови сторінку.</p>;
  }

  return <>{children}</>;
}
