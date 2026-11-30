import data from "@/data/exercises.json";
import type { Exercise } from "@/lib/taxonomy";

// Übungskatalog des Elternbereichs: vollständig statisch aus der JSON-Datei.
// (Die Tabelle public.exercises + supabase/seed.sql bleiben für später, die
// Seite hängt aber nicht von der Datenbank ab.)

const exercises: Exercise[] = (data as Exercise[])
  .filter((e) => e.published)
  .sort((a, b) => a.title.localeCompare(b.title, "de"));

export function getExercises(): Exercise[] {
  return exercises;
}

export function getExercise(slug: string): Exercise | null {
  return exercises.find((e) => e.slug === slug) ?? null;
}
