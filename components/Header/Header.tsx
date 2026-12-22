"use client";

import Link from "next/link";
import { Logo } from "../Logo/Logo";
import { AuthNavigation } from "@/components/AuthNavigation/AuthNavigation";
import css from "./Header.module.css";

export default function Header() {
  return (
    <header className={css.header}>
      <Logo />
      <nav aria-label="Main Navigation">
        <ul className={css.navigation}>
          <li className={css.navigationItem}>
            <Link href="/" className={css.navigationLink}>
              Головна
            </Link>
          </li>
          <li className={css.navigationItem}>
            <Link href="/articles" className={css.navigationLink}>
              Статті
            </Link>
          </li>
          <AuthNavigation />
        </ul>
      </nav>
    </header>
  );
}
