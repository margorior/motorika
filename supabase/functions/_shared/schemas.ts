// GENERIERT aus src/lib/ai/schemas.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

import { z } from "npm:zod@4.6.7";
import { MOTIF_KEYS } from "./motifs.ts";
import { WORKSHEET_TYPES } from "./worksheet-types.ts";
import { MATERIAL_TYPES } from "./material-types.ts";

// ---------------------------------------------------------------------------
// Ausgabeschemas (Structured Outputs). Bewusst ohne min/max/optional:
// alle Felder sind Pflicht, leere Arrays/Strings sind erlaubt.
// ---------------------------------------------------------------------------

const activity = z.object({
  name: z.string(),
  beschreibung: z.string(),
  minuten: z.number(),
});

const phase = z.object({
  titel: z.string(),
  minuten: z.number(),
  aktivitaeten: z.array(activity),
});

export const stundeOutputSchema = z.object({
  titel: z.string(),
  kurzbeschreibung: z.string(),
  ziele: z.array(z.string()),
  material: z.array(z.string()),
  ablauf: z.object({
    einstieg: phase,
    hauptteil: phase,
    abschluss: phase,
  }),
  differenzierung: z.object({
    leichter: z.array(z.string()),
    schwerer: z.array(z.string()),
  }),
  varianten: z.array(z.string()),
  dokumentation: z.array(z.string()),
  beobachtungskriterien: z.array(z.string()),
  hausaufgabe: z.string(),
  hinweise: z.array(z.string()),
});
export type StundeOutput = z.infer<typeof stundeOutputSchema>;

export const foerderzielOutputSchema = z.object({
  ziel: z.string(),
  kurzbeschreibung: z.string(),
  aktivitaeten: z.array(z.object({ name: z.string(), beschreibung: z.string(), alter: z.string() })),
  spiele: z.array(z.object({ name: z.string(), beschreibung: z.string() })),
  arbeitsblaetter: z.array(
    z.object({
      typ: z.enum(WORKSHEET_TYPES),
      thema: z.string(),
      beschreibung: z.string(),
    }),
  ),
  materialien: z.array(z.string()),
  beobachtungskriterien: z.array(z.string()),
  begruendung: z.object({
    text: z.string(),
    ansaetze: z.array(z.string()),
    unsicherheit: z.string(),
  }),
});
export type FoerderzielOutput = z.infer<typeof foerderzielOutputSchema>;

export const diagnoseOutputSchema = z.object({
  diagnose: z.string(),
  kurzinfo: z.string(),
  schwerpunkte: z.array(z.string()),
  uebungen: z.array(
    z.object({ name: z.string(), beschreibung: z.string(), foerderbereich: z.string() }),
  ),
  stundenideen: z.array(z.object({ titel: z.string(), ablauf: z.string() })),
  foerderideen: z.array(z.string()),
  hinweise: z.array(z.string()),
});
export type DiagnoseOutput = z.infer<typeof diagnoseOutputSchema>;

export const berichtOutputSchema = z.object({
  titel: z.string(),
  abschnitte: z.array(z.object({ ueberschrift: z.string(), text: z.string() })),
  empfehlungen: z.array(z.string()),
});
export type BerichtOutput = z.infer<typeof berichtOutputSchema>;

export const freiOutputSchema = z.object({
  titel: z.string(),
  einleitung: z.string(),
  abschnitte: z.array(
    z.object({
      ueberschrift: z.string(),
      text: z.string(),
      punkte: z.array(z.string()),
    }),
  ),
  hinweis: z.string(),
});
export type FreiOutput = z.infer<typeof freiOutputSchema>;

export const worksheetTextSchema = z.object({
  title: z.string(),
  instruction: z.string(),
  motif: z.enum(MOTIF_KEYS),
  tip: z.string(),
});

export const ROUTER_TOOLS = [
  "stunde",
  "arbeitsblatt",
  "material",
  "foerderziel",
  "diagnose",
  "bericht",
  "frei",
] as const;
export type RouterTool = (typeof ROUTER_TOOLS)[number];

export const routerOutputSchema = z.object({
  tool: z.enum(ROUTER_TOOLS),
  begruendung: z.string(),
  felder: z.object({
    alter: z.number().nullable(),
    dauer: z.number().nullable(),
    setting: z.enum(["einzel", "gruppe", "unbekannt"]),
    gruppengroesse: z.number().nullable(),
    thema: z.string(),
    diagnose: z.string(),
    foerderziel: z.string(),
    arbeitsblattTyp: z.enum([...WORKSHEET_TYPES, "unbekannt"]),
    materialTyp: z.enum([...MATERIAL_TYPES, "unbekannt"]),
  }),
});
export type RouterOutput = z.infer<typeof routerOutputSchema>;
