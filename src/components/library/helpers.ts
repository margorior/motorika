import { normalize } from "@/lib/engine/text";
import type { Labeled, LibExercise, LibTaxonomy } from "@/lib/library/types";

// Reine Hilfsfunktionen für Bibliothek und Elternbereich (Server und Client).

export const CATEGORIES = ["gm", "fm", "ps"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Bereich aus dem ID-Präfix (gm- grobmotorisch, fm- feinmotorisch, ps- psychomotorisch). */
export function exerciseCategory(ex: { id: string }): Category {
  const prefix = ex.id.slice(0, 2);
  return prefix === "fm" || prefix === "ps" ? prefix : "gm";
}

export function isCategory(v: unknown): v is Category {
  return typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);
}

export function labelOf(list: Labeled[], id: string): string {
  return list.find((x) => x.id === id)?.label ?? id;
}

/** Domänen absteigend nach Gewicht. */
export function sortedDomains(ex: { domains: Record<string, number> }): [string, number][] {
  return Object.entries(ex.domains).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** Schlanke Daten für Übungskarten (wenig Nutzlast im Browser). */
export type ExerciseCardData = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  ageMin: number;
  ageMax: number;
  durationMin: number;
  category: Category;
  domains: Record<string, number>;
  mainDomain: string;
  illustration: LibExercise["illustration"];
  /** normalisierter Suchtext (Titel, Kurzbeschreibung, Material, Bereiche) */
  search: string;
};

export function toCardData(ex: LibExercise, taxonomy: LibTaxonomy, extra: string[] = []): ExerciseCardData {
  const domains = sortedDomains(ex);
  return {
    id: ex.id,
    slug: ex.slug,
    title: ex.title,
    summary: ex.summary,
    ageMin: ex.ageMin,
    ageMax: ex.ageMax,
    durationMin: ex.durationMin,
    category: exerciseCategory(ex),
    domains: ex.domains,
    mainDomain: labelOf(taxonomy.domains, domains[0]?.[0] ?? ""),
    illustration: ex.illustration,
    search: normalize(
      [
        ex.title,
        ex.summary,
        ...ex.material.filter((m) => m !== "ohne").map((m) => labelOf(taxonomy.materials, m)),
        ...domains.map(([d]) => labelOf(taxonomy.domains, d)),
        ...extra,
      ].join(" "),
    ),
  };
}

/** Passt der Suchtext? Alle Wörter müssen vorkommen. */
export function matchesText(search: string, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;
  return q.split(/\s+/).every((w) => search.includes(w));
}

/** Relevanz einer Übung für ein Problem (Problemgewichte × Übungsgewichte, Anpassung als Bonus). */
export function problemScore(
  ex: { domains: Record<string, number>; adaptations?: Record<string, string> },
  problem: { id: string; domains: Record<string, number> },
): number {
  let s = 0;
  for (const [d, w] of Object.entries(problem.domains)) s += w * (ex.domains[d] ?? 0);
  if (ex.adaptations?.[problem.id]) s += 6;
  return s;
}

/** Mindestrelevanz, damit eine Übung unter einem Problem erscheint. */
export const PROBLEM_MIN_SCORE = 6;
