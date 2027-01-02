import Image from "next/image";
import type { ArticleDetailsData } from "@/types/articleDetails";
import SaveArticleAction from "@/components/SaveArticleAction/SaveArticleAction";
import styles from "./ArticleDetails.module.css";

export default function ArticleDetails({ article }: { article: ArticleDetailsData }) {
  const date = article.publishedAt
    ? new Intl.DateTimeFormat("uk-UA", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(article.publishedAt))
    : undefined;

  return (
    <section className="surface">
      <article>
        <header className={`${styles.hero} container`}>
          <div className={styles.intro}>
            <h1 className={styles.title}>{article.title}</h1>
            {(article.author || date) && (
              <div className={styles.meta}>
                {article.author && (
                  <p>
                    <strong>Автор статті</strong> {article.author}
                  </p>
                )}
                {date && (
                  <p>
                    <strong>Опубліковано</strong>{" "}
                    <time dateTime={article.publishedAt}>{date}</time>
                  </p>
                )}
              </div>
            )}
          </div>
          {article.imageUrl && (
            <Image
              className={styles.image}
              src={article.imageUrl}
              alt={`Обкладинка статті «${article.title}»`}
              width={643}
              height={521}
              unoptimized
            />
          )}
        </header>

        <div className={`${styles.body} container`}>
          <div className={styles.content}>{article.content}</div>
          <aside className={styles.save}>
            <h2>Збережіть собі статтю</h2>
            <p>Вона буде доступна у вашому профілі у розділі «Збережене».</p>
            <SaveArticleAction articleId={article._id} />
          </aside>
        </div>
      </article>
    </section>
  );
}
