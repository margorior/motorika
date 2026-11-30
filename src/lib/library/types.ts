// Typen der lokalisierten Bibliothek (erzeugt von scripts/build-library.mjs).
// Keine Importe mit "@/"-Alias: Diese Datei wird auch von Node-Skripten genutzt.

export type Lang = "de" | "fr";

export type PhaseId = "einstieg" | "hauptteil" | "abschluss";
export type SettingId = "einzel" | "gruppe" | "partner";
export type PlaceId = "turnhalle" | "klassenzimmer" | "zuhause" | "draussen";
export type ReportLevel = "erreicht" | "teilweise" | "noch_nicht";
export type ReportEvolution = "verbessert" | "stabil" | "rueckschritt";
export type RecommendationContext = "schule" | "zuhause" | "sitzung";

export type IllustrationSpecData = {
  pose: string;
  props: string[];
  motion: string;
  mirror: boolean;
};

export type LibExercise = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  /** Domäne → Gewicht 1–3 (3 = Hauptziel) */
  domains: Record<string, number>;
  ageMin: number;
  ageMax: number;
  phases: PhaseId[];
  settings: SettingId[];
  places: PlaceId[];
  durationMin: number;
  intensity: 1 | 2 | 3;
  difficulty: 1 | 2 | 3;
  material: string[];
  steps: string[];
  easier: string;
  harder: string;
  groupVariant: string;
  observe: string[];
  why: string;
  parentFriendly: boolean;
  homeVersion: string | null;
  /** Problem-ID → Anpassung */
  adaptations: Record<string, string>;
  safety: string | null;
  illustration: IllustrationSpecData;
};

export type Labeled = { id: string; label: string };

export type LibTaxonomy = {
  ageBands: { id: string; min: number; max: number }[];
  domains: Labeled[];
  problems: (Labeled & { domains: Record<string, number> })[];
  materials: Labeled[];
  places: Labeled[];
  phases: Labeled[];
  settings: Labeled[];
};

export type DomainTemplate = {
  goals: Record<string, string[]>;
  observe: string[];
  report: Record<ReportLevel | ReportEvolution, string[]>;
  reportParents: Record<ReportLevel | ReportEvolution, string[]>;
  recommendations: { context: RecommendationContext; text: string }[];
  worksheetTypes: string[];
  materialTypes: string[];
};

export type ProblemInfo = { description: string; signs: string[]; focus: string };

export type Theme = {
  id: string;
  name: string;
  ageMin: number;
  ageMax: number;
  titles: string[];
  intro: string[];
  stationNames: string[];
  closing: string[];
  certificate: string;
};

export type Ritual = { id: string; ageMin: number; ageMax: number; title: string; text: string };

export type LibTemplates = {
  domains: Record<string, DomainTemplate>;
  problems: { disclaimer: string; items: Record<string, ProblemInfo> };
  themes: Theme[];
  rituals: { greeting: Ritual[]; reflection: Ritual[] };
  parentLetter: { subject: string; text: string };
  phrases: { transitions: string[]; encouragements: string[]; safety: string[] };
};

export type Library = {
  lang: Lang;
  version: number;
  taxonomy: LibTaxonomy;
  exercises: LibExercise[];
  templates: LibTemplates;
};
