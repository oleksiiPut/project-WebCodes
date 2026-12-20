import Image from "next/image";
import styles from "./About.module.css";

const benefits = [
  {
    icon: "/images/home/steps.svg",
    title: "Маленькі кроки щодня",
    text: "Ми показуємо, як прості дії — від ранкового запису в нотатнику до 10-хвилинної прогулянки — можуть змінювати життя.",
  },
  {
    icon: "/images/home/balance.svg",
    title: "Баланс без стресу",
    text: "Жодних виснажливих порад. Лише корисні практики, які легко вплітаються у твій ритм і справді працюють.",
  },
];

export default function About() {
  return (
    <section className="surface section-large">
      <div className={`container ${styles.inner}`}>
        <h2 className="display-xl">Чому варто читати “Щоденці”?</h2>

        <div className={styles.content}>
          <p className={styles.text}>
            У світі, де все крутиться надто швидко, важливо мати прості
            орієнтири. “Щоденці” допоможуть зосередитися на головному: звичках,
            що формують баланс, ефективність і внутрішню гармонію.
          </p>

          <ul className={styles.list} role="list">
            {benefits.map(({ icon, title, text }) => (
              <li key={title} className={styles.item}>
                <Image src={icon} alt="" width={48} height={48} />
                <h3 className={styles.itemTitle}>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
