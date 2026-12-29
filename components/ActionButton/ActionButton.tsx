import Link from "next/link";
// import styles from "./ActionButton.module.css";

type ActionButtonProps = {
  text: string;
  href: string;
  variant?: "primary" | "secondary";
  className?: string;  
}

export default function ActionButton({ 
  text,
  href,
  variant = "secondary",
  className = "",
}: ActionButtonProps) {
  return (
    <Link href={href} className={`button-${variant} ${className}`.trim()}>
      {text}
    </Link>
  );
}