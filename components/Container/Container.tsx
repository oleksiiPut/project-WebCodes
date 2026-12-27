import type { ReactNode } from "react";
import styles from "./Container.module.css";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export default function Container({ children, className }: ContainerProps) {
  const containerClassName = [styles.container, className]
    .filter(Boolean)
    .join(" ");
  return <div className={containerClassName}>{children}</div>;
}
