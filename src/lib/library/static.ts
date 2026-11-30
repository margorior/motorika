import libraryDe from "@/generated/library.de.json";
import libraryFr from "@/generated/library.fr.json";
import type { Lang, LibExercise, Library } from "./types";

// Statischer Zugriff für Seiten, die beim Build gerendert werden
// (Elternbereich, Übungsseiten). Nicht in Client-Komponenten importieren –
// dort loadLibrary() verwenden, damit die Daten nur bei Bedarf geladen werden.

const libraries: Record<Lang, Library> = {
  de: libraryDe as unknown as Library,
  fr: libraryFr as unknown as Library,
};

export function getLibrary(lang: Lang): Library {
  return libraries[lang] ?? libraries.de;
}

export function getExerciseBySlug(lang: Lang, slug: string): LibExercise | null {
  return getLibrary(lang).exercises.find((e) => e.slug === slug) ?? null;
}

/** Alle Slugs (identisch in allen Sprachen). */
export function allExerciseSlugs(): string[] {
  return libraries.de.exercises.map((e) => e.slug);
}

export function parentExercises(lang: Lang): LibExercise[] {
  return getLibrary(lang)
    .exercises.filter((e) => e.parentFriendly)
    .sort((a, b) => a.title.localeCompare(b.title, lang));
}
