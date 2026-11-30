import { z } from "zod";
import { MOTIF_KEYS } from "@/lib/motifs";
import type { WorksheetFont } from "@/lib/worksheets/types";

// Vertrag zwischen den Inhalten (aus der Übungsbibliothek bzw. Standardtexten,
// gespeichert als JSON und mit zod geprüft) und den deterministischen
// Drucklayouts (src/components/material). Die Anzahl der Elemente wird im
// Layout bzw. in normalizeMaterial robust behandelt.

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

/** Zeichnung einer Übung (Spezifikation für den Illustrationsgenerator). */
export const illuSchema = z.object({
  pose: z.string().max(40),
  props: z.array(z.string().max(40)).max(8).optional(),
  motion: z.string().max(20).optional(),
  mirror: z.boolean().optional(),
});
export type IlluSpec = z.infer<typeof illuSchema>;
const illu = illuSchema.optional();

export const materialSchemas = {
  /** Bewegungswürfel: genau 6 Seiten */
  wuerfel: z.object({
    title: z.string(),
    faces: z.array(z.object({ text: z.string(), motif, illu })),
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
        illu,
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
    rows: z.array(z.object({ exercise: z.string(), detail: z.string(), motif, illu })),
  }),
  /** Memory: Paare (6–8), jede Karte doppelt gedruckt */
  memory: z.object({
    title: z.string(),
    rule: z.string(),
    pairs: z.array(z.object({ label: z.string(), motif, illu })),
  }),
  /** Bildkarten (8–12): Motiv + Wort/Bewegungsauftrag */
  bildkarten: z.object({
    title: z.string(),
    cards: z.array(z.object({ word: z.string(), motif, illu })),
  }),
  /** Domino: Kette aus Elementen (8–12), das Layout bildet die Steine */
  domino: z.object({
    title: z.string(),
    items: z.array(z.object({ word: z.string(), motif, illu })),
  }),
  /** Würfelspiel: Spielplan mit Aktionsfeldern (16–24) */
  wuerfelspiel: z.object({
    title: z.string(),
    rules: z.array(z.string()),
    fields: z.array(z.object({ text: z.string(), motif, illu })),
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
