import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: { default: "Campus Store", template: "%s | Campus Store" },
  description: "Everyday essentials for students",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body>
        <SiteHeader />
        <main className="mx-auto max-w-7xl px-3 py-3">{children}</main>
      </body>
    </html>
  );
}
