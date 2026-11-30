"use client";

import { usePathname } from "next/navigation";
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
 * Umschalter DE | FR als runde Pille (Design „Soft“): gleiche Seite in der
 * anderen Sprache (inkl. URL-Parameter). Echte Links – funktionieren auch ohne
 * JavaScript; beim Klick wird die Wahl gemerkt.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const lang = useLang();
  const t = useT();
  const pathname = usePathname() || `/${lang}/`;

  return (
    <nav
      aria-label={t.language.switchTo}
      className={cn("inline-flex items-center gap-0.5 rounded-full bg-surface p-1 shadow-chip", className)}
    >
      {locales.map((l) => {
        const active = l === lang;
        const href = `${BASE_PATH}${switchLocalePath(pathname, l)}`;
        return (
          <a
            key={l}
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
              "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2.5 text-[0.8rem] font-bold tracking-wide transition-colors",
              active ? "bg-primary-soft text-primary" : "text-subtle hover:text-ink",
            )}
          >
            <span className="sr-only">{t.language.names[l]}</span>
            <span aria-hidden>{t.language.short[l]}</span>
          </a>
        );
      })}
    </nav>
  );
}
