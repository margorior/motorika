import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import { t } from "@/lib/i18n";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${t.brand.name} – ${t.brand.tagline}`,
    template: `%s · ${t.brand.name}`,
  },
  description: t.brand.description,
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0E6B5C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang={t.meta.htmlLang} className={`${fontVariables} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-bg text-ink">{children}</body>
    </html>
  );
}
