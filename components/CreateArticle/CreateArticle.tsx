import CreateArticleForm from "@/components/CreateArticleForm/CreateArticleForm";
import styles from "./CreateArticle.module.css";

export default function CreateArticle() {
  return (
    <section className={`surface ${styles.section}`}>
      <div className="container">
        <div className={styles.content}>
          <h1 className="display-xl">Створити нову статтю</h1>
          <CreateArticleForm />
        </div>
      </div>
    </section>
  );
}
