import type { Metadata, Viewport } from "next";
import { fontVariables } from "./fonts";
import { SUPABASE_CONFIGURED, SUPABASE_URL } from "@/lib/config";
import { t } from "@/lib/i18n";
import "./globals.css";

// GitHub Pages erlaubt keine eigenen HTTP-Header. Die Content-Security-Policy
// wird deshalb als <meta> ausgeliefert (frame-ancestors ist dort nicht möglich).
// Keine externen Skripte, Schriften oder Tracker: Schriften hostet next/font selbst.
const isDev = process.env.NODE_ENV === "development";
const supabaseOrigin = SUPABASE_CONFIGURED ? new URL(SUPABASE_URL).origin : "";

const csp = [
  "default-src 'self'",
  // 'unsafe-inline': Inline-Bootstrap-Skripte des statischen Next-Exports (ohne Nonce möglich)
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

export const metadata: Metadata = {
  title: {
    default: `${t.brand.name} – ${t.brand.tagline}`,
    template: `%s · ${t.brand.name}`,
  },
  description: t.brand.description,
  referrer: "strict-origin-when-cross-origin",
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
      <head>
        <meta httpEquiv="Content-Security-Policy" content={csp} />
      </head>
      <body className="flex min-h-full flex-col bg-bg text-ink">{children}</body>
    </html>
  );
}
