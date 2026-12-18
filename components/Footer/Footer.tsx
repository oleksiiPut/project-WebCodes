import Link from "next/link";
import { Logo } from "../Logo/Logo";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.content}>
          <div className={styles.logoWrap}>
            <Logo />
          </div>

          <div className={styles.socialWrap}>
            <nav aria-label="Соціальні мережі">
              <ul className={styles.socialList}>
                <li>
                  <a
                    href="https://www.facebook.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className={styles.socialLink}
                  >
                    <svg className={styles.socialIcon} aria-hidden="true">
                      <use href="/images/sprite.svg#icon-facebook" />
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.instagram.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className={styles.socialLink}
                  >
                    <svg className={styles.socialIcon} aria-hidden="true">
                      <use href="/images/sprite.svg#icon-instagram" />
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X"
                    className={styles.socialLink}
                  >
                    <svg className={styles.socialIcon} aria-hidden="true">
                      <use href="/images/sprite.svg#icon-x" />
                    </svg>
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.youtube.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className={styles.socialLink}
                  >
                    <svg className={styles.socialIcon} aria-hidden="true">
                      <use href="/images/sprite.svg#icon-youtube" />
                    </svg>
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <div className={styles.navColumn}>
            <nav aria-label="Навігація у футері">
              <ul className={styles.navList}>
                <li>
                  <Link href="/" className={styles.navLink}>
                    Головна
                  </Link>
                </li>
                <li>
                  <Link href="/articles" className={styles.navLink}>
                    Статті
                  </Link>
                </li>
                <li>
                  <Link href="/authors" className={styles.navLink}>
                    Щоденці
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        <div className={styles.credits}>
          <hr className={styles.divider} aria-hidden="true" />
          <div className={styles.creditsRow}>
            <p className={styles.creditsText}>
              © 2027 Щоденці. Усі права захищені.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
