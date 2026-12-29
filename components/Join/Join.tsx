"use client";

import Image from "next/image";
import Link from "next/link";
import { useAuthStore } from "@/lib/store/authStore";
import styles from "./Join.module.css";

export default function Join() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <section id="join" className={`surface ${styles.join}`}>
      <div className="container">
        <div className={styles.banner}>
          <Image
            src="/images/home/join.webp"
            alt=""
            fill
            sizes="(min-width: 1440px) 1312px, (min-width: 768px) 704px, 335px"
            className={styles.image}
          />

          <div className={styles.content}>
            <h2 className={styles.title}>
              Ставай частиною спільноти корисних звичок
            </h2>
            <p className={styles.text}>
              Приєднуйся до “Щоденців” — людей, які щодня роблять маленькі кроки
              до здоров’я, продуктивності та балансу. Ділися своїм досвідом і
              надихай інших на зміни.
            </p>
            <Link
              href={isAuthenticated ? "/profile" : "/auth/register"}
              className={`button-primary ${styles.button}`}
            >
              Розпочати сьогодні
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
