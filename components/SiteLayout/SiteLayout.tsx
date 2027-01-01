"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import SimpleHeader from "@/components/SimpleLayout/SimpleHeader";
import SimpleFooter from "@/components/SimpleLayout/SimpleFooter";

const SIMPLE_PATHS = ["/auth/login", "/auth/register"];

interface SiteLayoutProps {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

// На вході й реєстрації за макетом лише логотип і «© 2027 Щоденці».
export default function SiteLayout({
  header,
  footer,
  children,
}: SiteLayoutProps) {
  const pathname = usePathname();
  const isSimplePage = SIMPLE_PATHS.includes(pathname);

  return (
    <>
      {isSimplePage ? <SimpleHeader /> : header}
      <main>{children}</main>
      {isSimplePage ? <SimpleFooter /> : footer}
    </>
  );
}
