import Link from "next/link";
import css from "./MessageNoStories.module.css";

interface Props {
  text: string;
  buttonText: string;
  href?: string;
}
export default function MessageNoStories({
  text,
  buttonText,
  href = "/articles",
}: Props) {
  return (
    <div className={css.box}>
      <p className={css.text}>{text}</p>
      <Link href={href} className={`button-primary ${css.button}`}>
        {buttonText}
      </Link>
    </div>
  );
}
