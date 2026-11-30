import { de } from "./de";

// Mehrsprachigkeit (FR / LB / EN) ist als Erweiterung vorgesehen:
// 1. Datei src/lib/i18n/fr.ts mit derselben Struktur wie de.ts anlegen
//    (Typ `Dictionary` erzwingt Vollständigkeit),
// 2. hier in `dictionaries` eintragen,
// 3. Locale aus Profil (profiles.locale) oder URL bestimmen.

export const locales = ["de"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "de";

const dictionaries = { de } as const;

export function getDictionary(locale: Locale = defaultLocale) {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

/** Wörterbuch der aktuellen (Standard-)Sprache. */
export const t = getDictionary(defaultLocale);

export type { Dictionary } from "./de";

export function formatDate(value: string | Date): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(t.meta.locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}
