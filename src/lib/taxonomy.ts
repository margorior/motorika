// Feste Schlüssel des Übungskatalogs. Anzeigenamen stehen in src/lib/i18n/de.ts.

export const AGE_GROUPS = ["3-4", "5-6", "7-8"] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export const FOCUS_AREAS = [
  "balance",
  "stifthaltung",
  "kraft",
  "aufmerksamkeit",
] as const;
export type FocusArea = (typeof FOCUS_AREAS)[number];

export const CATEGORIES = [
  "bewegungsspiele",
  "feinmotorik",
  "grobmotorik",
  "konzentration",
  "entspannung",
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Exercise = {
  slug: string;
  title: string;
  summary: string;
  category: Category;
  age_groups: AgeGroup[];
  focus_areas: FocusArea[];
  material: string[];
  steps: string[];
  variations: string[];
  duration_min: number;
  lang: string;
  published: boolean;
};

export function isAgeGroup(v: string | undefined | null): v is AgeGroup {
  return !!v && (AGE_GROUPS as readonly string[]).includes(v);
}
export function isFocusArea(v: string | undefined | null): v is FocusArea {
  return !!v && (FOCUS_AREAS as readonly string[]).includes(v);
}
export function isCategory(v: string | undefined | null): v is Category {
  return !!v && (CATEGORIES as readonly string[]).includes(v);
}
