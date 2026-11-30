import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import { BASE_PATH } from "@/lib/config";
import { CSP } from "@/lib/csp";
import { getDictionary, locales } from "@/lib/i18n";
import { localeRedirectScript } from "@/lib/i18n/redirect-script";
import "./globals.css";

// Globale 404-Seite (GitHub Pages: 404.html). Alte Links ohne Sprachpräfix
// (z. B. /motorika/eltern/…) werden im Browser auf /<lang>/… umgeleitet.
export const metadata: Metadata = {
  title: "404 · Motorika",
  robots: { index: false, follow: false },
};

export default function GlobalNotFound() {
  return (
    <html lang="de" className={`${fontVariables} h-full antialiased`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={CSP} />
      </head>
      <body className="flex min-h-full flex-col bg-bg text-ink">
        <script dangerouslySetInnerHTML={{ __html: localeRedirectScript({ keepPath: true }) }} />
        <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-8 px-4 py-16">
          {locales.map((l) => {
            const t = getDictionary(l);
            return (
              <section key={l} lang={l}>
                <h1 className="text-2xl font-extrabold">{t.common.notFoundTitle}</h1>
                <p className="mt-1 text-muted">{t.common.notFoundText}</p>
                {/* Absichtlich <a>: diese Seite liegt außerhalb der Sprach-Layouts */}
                <a
                  href={`${BASE_PATH}/${l}/`}
                  className="mt-3 inline-flex min-h-11 items-center rounded-full bg-primary px-5 font-semibold text-white"
                >
                  {t.common.toHome}
                </a>
              </section>
            );
          })}
        </main>
      </body>
    </html>
  );
}
