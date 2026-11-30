import { de, type Dictionary } from "./de";
import { fr } from "./fr";

// Sprachen der Oberfläche. URL-Schema: /<lang>/… (z. B. /de/eltern/, /fr/eltern/).
// Weitere Sprache (z. B. LB/EN): Datei mit Typ `Dictionary` anlegen, hier eintragen
// und in `locales` ergänzen – der Typ erzwingt alle Schlüssel.

export const locales = ["de", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "de";

/** Schlüssel im localStorage für die gewählte Sprache. */
export const LOCALE_STORAGE_KEY = "motorika-lang";

const dictionaries: Record<Locale, Dictionary> = { de, fr };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (locales as readonly string[]).includes(v);
}

export function getDictionary(locale: Locale = defaultLocale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

/** Pfad mit Sprachpräfix: lp("fr", "/eltern/") → "/fr/eltern/". */
export function lp(locale: Locale, path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${p}`;
}

/** Tauscht das Sprachpräfix eines Pfads aus (/de/eltern/x/ → /fr/eltern/x/). */
export function switchLocalePath(pathname: string, target: Locale): string {
  const parts = pathname.split("/");
  if (isLocale(parts[1])) parts[1] = target;
  else parts.splice(1, 0, target);
  const out = parts.join("/") || `/${target}/`;
  return out.endsWith("/") ? out : `${out}/`;
}

export type { Dictionary } from "./de";

export function formatDate(value: string | Date, locale: Locale = defaultLocale): string {
  const d = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(getDictionary(locale).meta.locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

/** Sprache aus den Routenparametern (/[lang]/…) lesen. */
export async function langFromParams(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params;
  return isLocale(lang) ? lang : defaultLocale;
}

/** Typ der Seiten-Props unter /[lang]. */
export type LangPageProps = { params: Promise<{ lang: string }> };
