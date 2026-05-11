import type { Metadata, Viewport } from "next";
import { AppSettingsProvider } from "@/components/app-settings-provider";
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
      <body data-lang="ko" data-theme="light" data-compact="false" data-show-numbers="true">
        <AppSettingsProvider>{children}</AppSettingsProvider>
      </body>
    </html>
  );
}
