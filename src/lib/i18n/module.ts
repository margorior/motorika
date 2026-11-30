import type { Widen } from "./de";
import { useLang } from "./client";
import type { Locale } from "./index";

// Zweisprachige Textmodule für einzelne Bereiche (src/lib/i18n/modules/*.ts).
// Deutsch ist die Referenz, Französisch muss dieselben Schlüssel haben.

export type Bilingual<T> = { de: T; fr: Widen<T> };

export function defineModule<T>(de: T, fr: Widen<T>): Bilingual<T> {
  return { de, fr };
}

/** Texte eines Moduls in der Sprache der aktuellen Seite (Client). */
export function useModule<T>(mod: Bilingual<T>): Widen<T> {
  const lang = useLang();
  return (lang === "fr" ? mod.fr : mod.de) as Widen<T>;
}

/** Texte eines Moduls für eine bestimmte Sprache (Server-Komponenten). */
export function moduleFor<T>(mod: Bilingual<T>, lang: Locale): Widen<T> {
  return (lang === "fr" ? mod.fr : mod.de) as Widen<T>;
}
