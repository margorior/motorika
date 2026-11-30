import "server-only";
import fallbackData from "@/data/exercises.json";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/server";
import type { Exercise } from "@/lib/taxonomy";

// Übungskatalog: aus Supabase (öffentliche, veröffentlichte Einträge) oder –
// ohne Konfiguration bzw. bei Fehlern – aus der lokalen JSON-Datei.

const FIELDS =
  "slug, title, summary, category, age_groups, focus_areas, material, steps, variations, duration_min, lang, published";

const fallback = (fallbackData as Exercise[]).filter((e) => e.published);

export type CatalogSource = "database" | "fallback";

export async function getExercises(): Promise<{ exercises: Exercise[]; source: CatalogSource }> {
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await createPublicClient()
        .from("exercises")
        .select(FIELDS)
        .eq("published", true)
        .eq("lang", "de")
        .order("title");
      if (!error && data && data.length > 0) {
        return { exercises: data as Exercise[], source: "database" };
      }
    } catch {
      // Fallback unten
    }
  }
  return {
    exercises: [...fallback].sort((a, b) => a.title.localeCompare(b.title, "de")),
    source: "fallback",
  };
}

export async function getExercise(slug: string): Promise<Exercise | null> {
  const { exercises } = await getExercises();
  return exercises.find((e) => e.slug === slug) ?? null;
}

export function fallbackSlugs(): string[] {
  return fallback.map((e) => e.slug);
}
