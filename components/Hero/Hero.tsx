import Image from "next/image";
import Container from "@/components/Container/Container";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={`surface section-large ${styles.hero}`}>
      <Container className={styles.inner}>
        <div className={styles.content}>
          <h1 className={styles.title}>Маленькі кроки — великі зміни</h1>
          <p className={styles.text}>
            “Щоденці” — це блог про корисні звички, баланс і продуктивність. Ми
            ділимося простими ідеями та практиками, які допоможуть тобі бути
            ефективнішим щодня без зайвого стресу
          </p>
          <a href="#join" className={`button-primary ${styles.button}`}>
            Доєднатися
          </a>
        </div>

        <div className={styles.imageWrap}>
          <Image
            src="/images/home/hero.webp"
            alt="Дівчина пише у блокноті за столом з чаєм"
            fill
            sizes="(min-width: 1440px) 640px, (min-width: 768px) 336px, 335px"
            className={styles.image}
            preload
          />
        </div>
      </Container>
    </section>
  );
}
