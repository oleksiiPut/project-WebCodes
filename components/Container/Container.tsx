import type { ReactNode } from "react";

import css from "./Container.module.css";

export default function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`${css.container} ${className}`}>{children}</div>;
}