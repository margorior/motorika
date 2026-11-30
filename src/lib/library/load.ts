import type { Lang, Library } from "./types";

// Lädt die Bibliothek einer Sprache bei Bedarf (eigener Chunk je Sprache,
// ~120 KB komprimiert). Einmal geladen, bleibt sie im Speicher.

const cache = new Map<Lang, Promise<Library>>();

export function loadLibrary(lang: Lang): Promise<Library> {
  let p = cache.get(lang);
  if (!p) {
    p = (
      lang === "fr"
        ? import("@/generated/library.fr.json").then((m) => m.default)
        : import("@/generated/library.de.json").then((m) => m.default)
    ) as Promise<Library>;
    cache.set(lang, p);
  }
  return p;
}
