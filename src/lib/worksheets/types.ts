import type { MotifKey } from "@/lib/motifs";

// Vertrag zwischen dem Formular (src/components/app/tools/arbeitsblatt-tool.tsx)
// und den deterministischen SVG-Motoren (src/lib/worksheets/engines, src/components/worksheet).

export const WORKSHEET_TYPES = [
  "schwung",
  "nachfahren",
  "labyrinth",
  "punkte",
  "muster",
  "spiegel",
  "schneiden",
  "wahrnehmung",
  "konzentration",
] as const;
export type WorksheetType = (typeof WORKSHEET_TYPES)[number];

export const WORKSHEET_FONTS = ["andika", "druck", "grundschrift"] as const;
export type WorksheetFont = (typeof WORKSHEET_FONTS)[number];

export type Difficulty = 1 | 2 | 3;

export type WorksheetOptions = {
  type: WorksheetType;
  /** Alter in Jahren (3–10). Beeinflusst Strichstärke, Größe, Anzahl. */
  age: number;
  difficulty: Difficulty;
  /** true = Farbe (Akzente in Sarcelle/Gelb), false = reines Schwarz-Weiß */
  color: boolean;
  /** Schreiblinien (Lineatur) unter Schwung-/Nachfahrübungen */
  writingLines: boolean;
  font: WorksheetFont;
  /** Seed für reproduzierbare Zufallsvarianten (Labyrinth, Muster …) */
  seed: number;
};

/** Textinhalt eines Arbeitsblatts (aus Thema und Blatttyp, siehe defaults.ts). */
export type WorksheetText = {
  title: string;
  instruction: string;
  motif: MotifKey;
  /** Kurzer Hinweis für die Fachkraft (wird klein in der Fußzeile gedruckt) */
  tip: string;
};

export function isWorksheetType(v: unknown): v is WorksheetType {
  return typeof v === "string" && (WORKSHEET_TYPES as readonly string[]).includes(v);
}
export function isWorksheetFont(v: unknown): v is WorksheetFont {
  return typeof v === "string" && (WORKSHEET_FONTS as readonly string[]).includes(v);
}
