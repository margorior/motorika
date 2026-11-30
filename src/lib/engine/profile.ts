import type { Library, LibExercise, PlaceId, SettingId } from "../library/types.ts";

// Kinderprofil (strukturiertes Formular, keine Freitext-Eingabe) und seine
// Wirkung auf die Auswahl der Übungen.

export type GoalLevel = "deutlich_unter" | "etwas_unter" | "altersgemaess";

export const TRAITS = [
  "ermuedet",
  "unruhig",
  "aengstlich",
  "beruehrung",
  "geraeusch",
  "vorhersehbar",
  "bilder",
  "keine_spruenge",
] as const;
export type TraitId = (typeof TRAITS)[number];

export const SCHOOL_LEVELS = ["c1", "c2", "c3", "c4", "sek"] as const;
export type SchoolLevel = (typeof SCHOOL_LEVELS)[number];

export type ChildProfile = {
  version: 1;
  /** Kürzel/Pseudonym (optional, nie ein Name) */
  kuerzel: string;
  ageYears: number;
  ageMonths: number | null;
  schoolLevel: SchoolLevel | null;
  problems: string[];
  mainProblem: string | null;
  /** Prioritäten (max. 3, geordnet) mit aktuellem Stand */
  goals: { domain: string; level: GoalLevel }[];
  traits: TraitId[];
  /** null = „Überrasch mich“ */
  themeId: string | null;
  duration: number;
  setting: SettingId;
  groupSize: number;
  place: PlaceId;
  /** verfügbares Material (IDs aus taxonomy.materials) */
  materials: string[];
  onlyNoMaterial: boolean;
  /**
   * Übungen für zu Hause (Elternplan/QR-Code): null = Vorschlag des Assistenten,
   * sonst die von Hand gewählten Übungsnummern.
   */
  homePlan: string[] | null;
};

export const EMPTY_PROFILE: ChildProfile = {
  version: 1,
  kuerzel: "",
  ageYears: 6,
  ageMonths: null,
  schoolLevel: null,
  problems: [],
  mainProblem: null,
  goals: [],
  traits: [],
  themeId: null,
  duration: 45,
  setting: "einzel",
  groupSize: 4,
  place: "turnhalle",
  materials: [],
  onlyNoMaterial: false,
  homePlan: null,
};

/** Materialgruppen für das Formular (deckt alle Material-IDs außer „ohne“ ab). */
export const MATERIAL_GROUPS: Record<"gross" | "klein" | "tisch", string[]> = {
  gross: [
    "matte", "weichbodenmatte", "keilmatte", "bank", "trampolin", "sprossenwand", "tunnel", "rollbrett",
    "gymnastikball", "schaukel", "wackelbrett", "pedalo", "koordinationsleiter", "medizinball",
  ],
  klein: [
    "ball", "reifen", "seil", "kegel", "sandsaeckchen", "tuecher", "luftballon", "igelball", "schaumstoffwuerfel",
    "kissen", "decke", "klebeband", "kreide", "trommel", "musik", "augenbinde", "sanduhr", "seifenblasen",
    "wuerfel", "bildkarten", "pfeilkarten", "spiegel", "kuscheltier", "zeitung", "becher", "loeffel",
    "fuehlsaeckchen", "sensorikwanne", "tafel",
  ],
  tisch: [
    "tisch", "stuhl", "papier", "stifte", "schere", "knete", "waescheklammern", "pinzette", "perlen", "pipette",
    "schnuersenkel", "knoepfe", "besteck", "schraubglaeser", "lineal", "kleber", "stifthalter", "muenzen",
  ],
};

const ALL_MATERIALS = [...MATERIAL_GROUPS.gross, ...MATERIAL_GROUPS.klein, ...MATERIAL_GROUPS.tisch];

/** Vorauswahl des Materials je Ort. */
export function materialsForPlace(place: PlaceId): string[] {
  switch (place) {
    case "turnhalle":
      return ALL_MATERIALS.filter((m) => !["schaukel", "pedalo", "medizinball", "sensorikwanne"].includes(m));
    case "klassenzimmer":
      return [
        ...MATERIAL_GROUPS.tisch,
        "ball", "sandsaeckchen", "tuecher", "luftballon", "klebeband", "kreide", "sanduhr", "wuerfel", "bildkarten",
        "pfeilkarten", "zeitung", "becher", "tafel", "seil", "reifen",
      ];
    case "zuhause":
      return [
        "tisch", "stuhl", "papier", "stifte", "schere", "knete", "waescheklammern", "knoepfe", "besteck", "loeffel",
        "becher", "kissen", "decke", "kuscheltier", "zeitung", "luftballon", "ball", "klebeband", "tuecher", "schnuersenkel",
        "seifenblasen", "spiegel",
      ];
    case "draussen":
      return ["ball", "seil", "kreide", "reifen", "kegel", "sandsaeckchen", "tuecher", "seifenblasen", "becher", "wuerfel"];
  }
}

// --- Ausschlüsse durch Besonderheiten (harte Filter, werden nie gelockert) ---

const JUMP_POSES = new Set(["springen", "huepfen_einbein", "seilspringen", "rollen"]);
const JUMP_MATERIAL = new Set(["trampolin", "weichbodenmatte"]);
const HEIGHT_ROTATION_POSES = new Set(["klettern", "drehen", "rollen"]);
const HEIGHT_ROTATION_MATERIAL = new Set(["sprossenwand", "trampolin", "schaukel", "pedalo", "weichbodenmatte"]);
const TOUCH_POSES = new Set(["massage_duo", "schubkarre"]);
/** Übungen mit direktem Körperkontakt (Hände aneinander, Antippen, Führen, Umriss nachzeichnen). */
const TOUCH_EXERCISES = new Set(["gm-030", "gm-027", "gm-029", "ps-037", "ps-002"]);
const TOUCH_MATERIAL = new Set(["igelball"]);
export const NOISY_MATERIAL = new Set(["trommel", "musik", "luftballon"]);
const VISUAL_MATERIAL = new Set(["bildkarten", "pfeilkarten", "spiegel"]);

/** Grund, warum eine Übung wegen einer Besonderheit ausgeschlossen ist (oder null). */
export function traitExclusion(ex: LibExercise, traits: readonly TraitId[]): TraitId | null {
  if (traits.includes("keine_spruenge")) {
    if (JUMP_POSES.has(ex.illustration.pose) || ex.material.some((m) => JUMP_MATERIAL.has(m))) return "keine_spruenge";
  }
  if (traits.includes("aengstlich")) {
    if (HEIGHT_ROTATION_POSES.has(ex.illustration.pose) || ex.material.some((m) => HEIGHT_ROTATION_MATERIAL.has(m))) {
      return "aengstlich";
    }
  }
  if (traits.includes("beruehrung")) {
    if (TOUCH_POSES.has(ex.illustration.pose) || TOUCH_EXERCISES.has(ex.id) || ex.material.some((m) => TOUCH_MATERIAL.has(m)) || (ex.domains.taktil ?? 0) >= 2) {
      return "beruehrung";
    }
  }
  return null;
}

/** Weiche Gewichtung durch Besonderheiten (Faktor auf die Bewertung). */
export function traitFactor(ex: LibExercise, traits: readonly TraitId[]): number {
  let f = 1;
  if (traits.includes("ermuedet")) {
    if (ex.durationMin > 10) f *= 0.7;
    if (ex.intensity === 3) f *= 0.6;
  }
  if (traits.includes("unruhig")) {
    if (ex.steps.length <= 4) f *= 1.15;
    if (ex.intensity >= 2) f *= 1.1;
  }
  if (traits.includes("aengstlich") && ex.difficulty === 3) f *= 0.6;
  if (traits.includes("geraeusch")) {
    if (ex.material.some((m) => NOISY_MATERIAL.has(m))) f *= 0.4;
    if (ex.intensity === 3) f *= 0.6;
  }
  if (traits.includes("vorhersehbar") && ex.adaptations.autismus) f *= 1.2;
  if (traits.includes("bilder") && ex.material.some((m) => VISUAL_MATERIAL.has(m))) f *= 1.3;
  return f;
}

/** Ziel-Schwierigkeit aus dem Stand der wichtigsten Priorität (und Ängstlichkeit). */
export function targetDifficulty(goals: ChildProfile["goals"], traits: readonly TraitId[]): number {
  const level = goals[0]?.level ?? "altersgemaess";
  let d = level === "deutlich_unter" ? 1 : level === "etwas_unter" ? 1.5 : 2.5;
  if (traits.includes("aengstlich")) d -= 0.5;
  return Math.max(1, d);
}

/**
 * Vorschlag der Förderziele aus den Problemen: Summe der Problemgewichte,
 * Hauptproblem doppelt gewichtet. Ergebnis absteigend sortiert.
 */
export function suggestDomains(lib: Library, problems: string[], mainProblem: string | null): { domain: string; weight: number }[] {
  const w: Record<string, number> = {};
  for (const pid of problems) {
    const p = lib.taxonomy.problems.find((x) => x.id === pid);
    if (!p) continue;
    const factor = pid === mainProblem ? 2 : 1;
    for (const [d, weight] of Object.entries(p.domains)) w[d] = (w[d] ?? 0) + weight * factor;
  }
  return Object.entries(w)
    .map(([domain, weight]) => ({ domain, weight }))
    .sort((a, b) => b.weight - a.weight || a.domain.localeCompare(b.domain));
}

/** Alter in Jahren (Monate werden für die Auswahl abgerundet). */
export function profileAge(p: ChildProfile): number {
  return Math.min(12, Math.max(3, Math.floor(p.ageYears)));
}
