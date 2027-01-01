import Link from "next/link";
import Container from "@/components/Container/Container";
import css from "./SimpleLayout.module.css";

export default function SimpleHeader() {
  return (
    <header>
      <Container className={css.header}>
        <Link href="/" className={css.logo} aria-label="Щоденці, на головну">
          <svg width="126" height="36" aria-hidden="true">
            <use href="/sprite.svg#logo" />
          </svg>
        </Link>
      </Container>
    </header>
  );
}
