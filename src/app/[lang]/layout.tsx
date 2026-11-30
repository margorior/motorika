import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { fontVariables } from "../fonts";
import { CSP } from "@/lib/csp";
import { getDictionary, isLocale, locales } from "@/lib/i18n";
import { I18nProvider } from "@/lib/i18n/client";
import "../globals.css";

// Root-Layout pro Sprache: /de/… und /fr/… werden beim Build statisch erzeugt.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = getDictionary(isLocale(lang) ? lang : undefined);
  return {
    title: { default: `${t.brand.name} – ${t.brand.tagline}`, template: `%s · ${t.brand.name}` },
    description: t.brand.description,
    referrer: "strict-origin-when-cross-origin",
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#0E6B5C",
  width: "device-width",
  initialScale: 1,
};

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} className={`${fontVariables} h-full antialiased`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
      </head>
      <body className="flex min-h-full flex-col bg-bg text-ink">
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
