import { Inter, Manrope } from "next/font/google";
import "modern-normalize/modern-normalize.css";
import "./globals.css";
import TanStackProvider from "@/components/TanStackProvider/TanStackProvider";
import AuthProvider from "@/components/AuthProvider/AuthProvider";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";

import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  variable: "--font-inter",
  display: "swap",
  subsets: ["latin", "cyrillic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  weight: "700",
  subsets: ["cyrillic"],
  display: "swap",
});

export const metadata = { title: "Щоденці" };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk" data-theme="light" suppressHydrationWarning>
      <head>
        {/* Ставить збережену тему до показу сторінки, щоб екран не блимав */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("theme")==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`,
          }}
        />
      </head>
      <body className={`${inter.variable} ${manrope.variable}`}>
        <TanStackProvider>
          <AuthProvider>
            <Header />
            <main>{children}</main>
            <Footer />
            <Toaster position="top-center" />
          </AuthProvider>
        </TanStackProvider>
      </body>
    </html>
  );
}
