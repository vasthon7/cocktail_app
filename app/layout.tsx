import type { Metadata, Viewport } from "next";
import { LanguageInitializer } from "@/components/language-initializer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cocktail Study App",
  description: "A mobile-first cocktail study app for Korean bartender certification.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f6efe2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body data-lang="ko">
        <LanguageInitializer />
        {children}
      </body>
    </html>
  );
}
