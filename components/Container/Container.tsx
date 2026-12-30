import type { ReactNode } from "react";

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export default function Container({ children, className }: ContainerProps) {
  const containerClassName = ["container", className]
    .filter(Boolean)
    .join(" ");
  return <div className={containerClassName}>{children}</div>;
}
