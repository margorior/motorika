// Motorika – Illustrationen: geschlossene Listen (taxonomy.json › illustration / materials).

export const POSES = [
  "stehen", "arme_hoch", "einbein", "balancieren", "gehen", "laufen", "springen", "huepfen_einbein",
  "krabbeln", "robben", "baerengang", "krebsgang", "schubkarre", "sitzen_boden", "schneidersitz",
  "sitzen_tisch", "knien", "bauchlage_flieger", "rueckenlage", "rollen", "werfen", "fangen", "kicken",
  "sitzball", "hocke", "dehnen", "partner", "malen_tisch", "schneiden", "faedeln", "greifen",
  "atmen", "klatschen", "trommeln", "entspannt_liegen", "rollbrett_bauch", "klettern", "tanzen",
  "planke", "vierfuessler_diagonal", "bauchlage_ruhig", "statue", "ziehen", "schieben", "tragen",
  "seilspringen", "drehen", "massage_duo", "malen_wand", "anziehen", "essen",
] as const;
export type Pose = (typeof POSES)[number];

/** Material-IDs aus taxonomy.json ohne "ohne". */
export const PROP_IDS = [
  "matte", "bank", "reifen", "ball", "gymnastikball", "luftballon", "seil", "kegel", "tunnel",
  "sandsaeckchen", "kissen", "rollbrett", "trampolin", "sprossenwand", "igelball", "tuecher",
  "schaumstoffwuerfel", "klebeband", "kreide", "papier", "stifte", "knete", "waescheklammern",
  "pinzette", "perlen", "schere", "becher", "loeffel", "zeitung", "wuerfel", "bildkarten", "trommel",
  "musik", "decke", "stuhl", "tisch", "spiegel", "fuehlsaeckchen", "seifenblasen", "pipette",
  "schnuersenkel", "knoepfe", "kuscheltier", "augenbinde", "sanduhr", "tafel", "pfeilkarten",
  "keilmatte", "weichbodenmatte", "schaukel", "wackelbrett", "pedalo", "koordinationsleiter",
  "medizinball", "besteck", "schraubglaeser", "lineal", "kleber", "sensorikwanne", "stifthalter",
  "muenzen",
] as const;
export type PropId = (typeof PROP_IDS)[number];

export const MOTIONS = ["none", "bounce", "forward", "rotate", "wave", "breath"] as const;
export type Motion = (typeof MOTIONS)[number];

export interface IllustrationSpec {
  pose: Pose;
  /** 0–3 Materialien; werden je nach Pose automatisch platziert. */
  props?: readonly PropId[];
  motion?: Motion;
  /** Horizontal spiegeln (Blickrichtung links statt rechts). */
  mirror?: boolean;
}

export interface RenderOptions {
  /** Hauptfarbe der Figur, Standard #E8574D. Hex (#rgb / #rrggbb) empfohlen. */
  accent?: string;
  /** Schwarz-Weiß für den Druck (nur Schwarz/Grau, keine dunklen Flächen). */
  mono?: boolean;
  /** Alternativtext, wird als <title> eingefügt. */
  title?: string;
}

export const isPose = (v: unknown): v is Pose => typeof v === "string" && (POSES as readonly string[]).includes(v);
export const isPropId = (v: unknown): v is PropId => typeof v === "string" && (PROP_IDS as readonly string[]).includes(v);
export const isMotion = (v: unknown): v is Motion => typeof v === "string" && (MOTIONS as readonly string[]).includes(v);
