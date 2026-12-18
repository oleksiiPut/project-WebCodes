import Link from "next/link";
import styles from "./Logo.module.css";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  const logoClassName = [styles.logo, className].filter(Boolean).join(" ");

  return (
    <Link href="/" className={logoClassName}>
      <svg className={styles.icon} aria-hidden="true">
        <use href="/images/sprite.svg#icon-bookmark" />
      </svg>
      <span className={styles.text}>Щоденці</span>
    </Link>
  );
}
