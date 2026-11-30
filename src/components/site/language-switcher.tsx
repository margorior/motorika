"use client";

import { usePathname } from "next/navigation";
import { Languages } from "lucide-react";
import { BASE_PATH } from "@/lib/config";
import { locales, LOCALE_STORAGE_KEY, switchLocalePath, type Locale } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/cn";

/** Merkt sich die gewählte Sprache (nur im Browser, kein Cookie). */
export function rememberLocale(lang: Locale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, lang);
  } catch {
    // privater Modus / Speicher gesperrt: Auswahl gilt nur für diese Seite
  }
}

/**
 * Umschalter DE | FR: gleiche Seite in der anderen Sprache (inkl. URL-Parameter).
 * Echte Links (funktionieren auch ohne JavaScript), beim Klick wird die Wahl gemerkt.
 */
export function LanguageSwitcher({ className, tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const lang = useLang();
  const t = useT();
  const pathname = usePathname() || `/${lang}/`;

  return (
    <nav aria-label={t.language.switchTo} className={cn("flex items-center gap-1", className)}>
      <Languages aria-hidden className={cn("size-4", tone === "dark" ? "text-white/70" : "text-muted")} />
      {locales.map((l, i) => {
        const active = l === lang;
        const href = `${BASE_PATH}${switchLocalePath(pathname, l)}`;
        return (
          <span key={l} className="flex items-center">
            {i > 0 ? (
              <span aria-hidden className={tone === "dark" ? "text-white/40" : "text-line-strong"}>
                |
              </span>
            ) : null}
            <a
              href={href}
              hrefLang={l}
              lang={l}
              aria-current={active ? "true" : undefined}
              title={t.language.names[l]}
              onClick={(e) => {
                rememberLocale(l);
                if (active) return;
                // gleiche Seite inkl. URL-Parameter (z. B. Vorbelegung der Werkzeuge) – normale Navigation
                e.currentTarget.href = `${href}${window.location.search}${window.location.hash}`;
              }}
              className={cn(
                "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-sm font-semibold",
                active
                  ? tone === "dark"
                    ? "text-white underline underline-offset-4"
                    : "text-primary underline underline-offset-4"
                  : tone === "dark"
                    ? "text-white/80 hover:text-white"
                    : "text-ink hover:text-primary",
              )}
            >
              <span className="sr-only">{t.language.names[l]}</span>
              <span aria-hidden>{t.language.short[l]}</span>
            </a>
          </span>
        );
      })}
    </nav>
  );
}
