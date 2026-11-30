// GENERIERT aus src/lib/material/types.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

import { z } from "npm:zod@4.6.7";
import { MOTIF_KEYS } from "./motifs.ts";
import type { WorksheetFont } from "./worksheet-types.ts";

// Vertrag zwischen KI (liefert Inhalte als JSON, validiert mit zod) und den
// deterministischen Drucklayouts (src/components/material).
// Hinweis: keine min/max-Constraints in den Schemas (Structured Outputs);
// Anzahl wird im Prompt vorgegeben und im Layout robust behandelt.

export const MATERIAL_TYPES = [
  "wuerfel",
  "stationen",
  "urkunde",
  "belohnung",
  "wochenplan",
  "memory",
  "bildkarten",
  "domino",
  "wuerfelspiel",
] as const;
export type MaterialType = (typeof MATERIAL_TYPES)[number];

export function isMaterialType(v: unknown): v is MaterialType {
  return typeof v === "string" && (MATERIAL_TYPES as readonly string[]).includes(v);
}

const motif = z.enum(MOTIF_KEYS);

export const materialSchemas = {
  /** Bewegungswürfel: genau 6 Seiten */
  wuerfel: z.object({
    title: z.string(),
    faces: z.array(z.object({ text: z.string(), motif })),
  }),
  /** Stationskarten (4–8) */
  stationen: z.object({
    title: z.string(),
    stations: z.array(
      z.object({
        title: z.string(),
        instruction: z.string(),
        material: z.string(),
        motif,
      }),
    ),
  }),
  /** Urkunde (Name wird handschriftlich eingetragen – nie gespeichert) */
  urkunde: z.object({
    title: z.string(),
    achievement: z.string(),
    text: z.string(),
    motif,
  }),
  /** Belohnungskarten (8) */
  belohnung: z.object({
    title: z.string(),
    cards: z.array(z.object({ text: z.string(), motif })),
  }),
  /** Wochenplan: Übungen × Wochentage zum Abhaken (3–6 Zeilen) */
  wochenplan: z.object({
    title: z.string(),
    intro: z.string(),
    rows: z.array(z.object({ exercise: z.string(), detail: z.string(), motif })),
  }),
  /** Memory: Paare (6–8), jede Karte doppelt gedruckt */
  memory: z.object({
    title: z.string(),
    rule: z.string(),
    pairs: z.array(z.object({ label: z.string(), motif })),
  }),
  /** Bildkarten (8–12): Motiv + Wort/Bewegungsauftrag */
  bildkarten: z.object({
    title: z.string(),
    cards: z.array(z.object({ word: z.string(), motif })),
  }),
  /** Domino: Kette aus Elementen (8–12), das Layout bildet die Steine */
  domino: z.object({
    title: z.string(),
    items: z.array(z.object({ word: z.string(), motif })),
  }),
  /** Würfelspiel: Spielplan mit Aktionsfeldern (16–24) */
  wuerfelspiel: z.object({
    title: z.string(),
    rules: z.array(z.string()),
    fields: z.array(z.object({ text: z.string(), motif })),
  }),
} as const;

export type MaterialContentMap = {
  [K in MaterialType]: z.infer<(typeof materialSchemas)[K]>;
};

export type MaterialDoc = {
  [K in MaterialType]: { type: K; content: MaterialContentMap[K] };
}[MaterialType];

export type MaterialOptions = {
  color: boolean;
  font: WorksheetFont;
};
