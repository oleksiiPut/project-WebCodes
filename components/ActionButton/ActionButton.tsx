import Link from "next/link";
import styles from "./ActionButton.module.css";

interface ActionButtonProps {
  text: string;
  href: string;  
}

export default function ActionButton({text, href}: ActionButtonProps) {
  return (
    <Link href={href} 
      className={`button-primary ${styles.link}`}>
        {text}
    </Link> 
  )  
}