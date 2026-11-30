// GENERIERT aus src/lib/ai/inputs.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

import { z } from "npm:zod@4.6.7";
import { WORKSHEET_TYPES } from "./worksheet-types.ts";
import { MATERIAL_TYPES } from "./material-types.ts";

// Validierung der Formulareingaben (Request-Bodies der KI-Routen).

const text = (max: number) => z.string().trim().max(max);
const age = z.number().int().min(2).max(14);

export const stundeInputSchema = z.object({
  age,
  duration: z.number().int().min(15).max(120),
  setting: z.enum(["einzel", "gruppe"]),
  groupSize: z.number().int().min(2).max(15),
  topic: text(200),
  goals: text(400),
  discipline: z.enum(["psychomotorik", "ergotherapie", "beides"]),
  space: text(200),
});
export type StundeInput = z.infer<typeof stundeInputSchema>;

export const arbeitsblattInputSchema = z.object({
  type: z.enum(WORKSHEET_TYPES),
  age,
  topic: text(80),
  goal: text(160),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});
export type ArbeitsblattInput = z.infer<typeof arbeitsblattInputSchema>;

export const materialInputSchema = z.object({
  type: z.enum(MATERIAL_TYPES),
  topic: text(80),
  age,
  goal: text(160),
});
export type MaterialInput = z.infer<typeof materialInputSchema>;

export const foerderzielInputSchema = z.object({
  goal: text(200).min(3),
  age: age.nullable(),
});
export type FoerderzielInput = z.infer<typeof foerderzielInputSchema>;

export const diagnoseInputSchema = z.object({
  diagnosis: text(120).min(2),
  age: age.nullable(),
});
export type DiagnoseInput = z.infer<typeof diagnoseInputSchema>;

export const berichtInputSchema = z.object({
  kuerzel: text(12),
  age,
  reportType: z.enum(["beobachtung", "verlauf", "abschluss", "elterninfo"]),
  period: text(120),
  notes: text(5000).min(10),
});
export type BerichtInput = z.infer<typeof berichtInputSchema>;

export const freiInputSchema = z.object({
  query: text(1200).min(3),
});
export type FreiInput = z.infer<typeof freiInputSchema>;

export const routeInputSchema = z.object({
  query: text(1200).min(3),
});

export const generateRequestSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("stunde"), input: stundeInputSchema }),
  z.object({ kind: z.literal("arbeitsblatt"), input: arbeitsblattInputSchema }),
  z.object({ kind: z.literal("material"), input: materialInputSchema }),
  z.object({ kind: z.literal("foerderziel"), input: foerderzielInputSchema }),
  z.object({ kind: z.literal("diagnose"), input: diagnoseInputSchema }),
  z.object({ kind: z.literal("bericht"), input: berichtInputSchema }),
  z.object({ kind: z.literal("frei"), input: freiInputSchema }),
]);
export type GenerateRequest = z.infer<typeof generateRequestSchema>;
