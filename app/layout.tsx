import type { Metadata } from "next";
import Script from "next/script";
import { mono, sans, thai } from "@/lib/fonts";
import { rssAlternate, sharedOpenGraph, siteUrl } from "@/lib/site-metadata";
import "./globals.css";

const description = "เรื่องที่เปลี่ยนไปในไทย เขียนสั้นๆ แบบ patch notes เกม พร้อมลิงก์ที่มาทุกข้อ";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Thailand Changelog | Patch notes for Thailand",
  description,
  openGraph: { ...sharedOpenGraph, title: "Thailand Changelog", description },
  twitter: { card: "summary_large_image", title: "Thailand Changelog", description },
  alternates: { types: rssAlternate },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`dark ${mono.variable} ${sans.variable} ${thai.variable}`}>
      <body className="antialiased">
        {children}
        {process.env.NEXT_PUBLIC_TRACWELL_PROJECT_KEY && (
          <Script
            src="https://collect.tracwell.app/script.js"
            data-project-key={process.env.NEXT_PUBLIC_TRACWELL_PROJECT_KEY}
            data-collection-mode="private"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}

