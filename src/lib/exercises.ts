import dataDe from "@/data/exercises.json";
import dataFr from "@/data/exercises.fr.json";
import type { Locale } from "@/lib/i18n";
import type { Exercise } from "@/lib/taxonomy";

// Übungskatalog des Elternbereichs: vollständig statisch aus JSON-Dateien je
// Sprache (gleiche Slugs). Die Tabelle public.exercises + supabase/seed.sql
// bleiben für später, die Seite hängt nicht von der Datenbank ab.

function prepare(list: Exercise[], locale: Locale): Exercise[] {
  return list
    .filter((e) => e.published)
    .sort((a, b) => a.title.localeCompare(b.title, locale));
}

const catalogs: Record<Locale, Exercise[]> = {
  de: prepare(dataDe as Exercise[], "de"),
  fr: prepare(dataFr as Exercise[], "fr"),
};

export function getExercises(locale: Locale): Exercise[] {
  return catalogs[locale] ?? catalogs.de;
}

export function getExercise(slug: string, locale: Locale): Exercise | null {
  return getExercises(locale).find((e) => e.slug === slug) ?? null;
}

/** Alle Slugs (identisch in allen Sprachen). */
export function exerciseSlugs(): string[] {
  return catalogs.de.map((e) => e.slug);
}
