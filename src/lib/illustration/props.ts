// Gegenstände (Materialien): Zeichnungen und Platzierungsvorlieben.
import type { PropId } from "./types";
import { type Paint, type Pt, at, circle, ellipse, f, line, path, poly, rect } from "./paint";

/** Platzierungsorte, die eine Pose anbieten kann. */
export type Slot =
  | "support" // unter den Kontaktpunkten (Füße, Hände, Körper)
  | "seat" // Sitzfläche unter dem Becken
  | "belly" // unter dem Rumpf (Bauchlage)
  | "pillow" // unter dem Kopf (Rückenlage)
  | "cover" // über dem liegenden Körper
  | "handN" // nahe Hand
  | "handF" // ferne Hand
  | "hands" // mit beiden Händen gehalten
  | "head" // auf dem Kopf balanciert
  | "back" // auf dem Rücken/Bauch (Vierfüßler)
  | "foot" // vor dem Fuß (Schuss)
  | "catch" // in der Luft vor den Händen
  | "rope" // Springseil
  | "between" // zwischen zwei Kindern
  | "drum" // Trommel vor dem Kind
  | "ladder" // Sprossenwand zum Klettern
  | "table" // auf dem Tisch
  | "floorF" // Boden vorn (Blickrichtung)
  | "floorB" // Boden hinten
  | "air" // schwebend
  | "eyes" // Augenbinde
  | "wallItem" // an Sprossenwand / Tafel befestigt
  | "pull" // wird gezogen
  | "cargo" // liegt auf dem gezogenen Gegenstand
  | "push" // wird geschoben
  | "board" // Tafel, an der gemalt wird
  | "jacket" // Kleidungsstück wird angezogen
  | "cutlery"; // Besteck beim Essen

export const UNIVERSAL_SLOTS: readonly Slot[] = ["floorF", "floorB", "air", "eyes"];

export const CAPACITY: Record<Slot, number> = {
  support: 1, seat: 1, belly: 1, pillow: 1, cover: 1, handN: 1, handF: 1, hands: 1, head: 1, back: 1,
  foot: 1, catch: 1, rope: 1, between: 1, drum: 1, ladder: 1, table: 3, floorF: 3, floorB: 3, air: 2,
  eyes: 1, wallItem: 1, pull: 1, cargo: 1, push: 1, board: 1, jacket: 1, cutlery: 1,
};

/** Standard-Reihenfolge der Platzierung je Material (Posen können überschreiben). */
export const PREFS: Record<PropId, readonly Slot[]> = {
  matte: ["support", "pull", "floorB"],
  bank: ["support", "belly", "seat", "floorB"],
  reifen: ["support", "between", "floorF"],
  ball: ["handN", "catch", "foot", "between", "hands", "back", "floorF"],
  gymnastikball: ["seat", "belly", "between", "push", "hands", "floorF"],
  luftballon: ["handN", "catch", "between", "air", "floorF"],
  seil: ["rope", "between", "pull", "support", "floorF"],
  kegel: ["floorF", "floorB"],
  tunnel: ["floorF", "floorB"],
  sandsaeckchen: ["handN", "catch", "back", "cargo", "floorF"],
  kissen: ["support", "pillow", "seat", "belly", "cargo", "floorF"],
  rollbrett: ["belly", "seat", "support", "pull", "push", "floorF"],
  trampolin: ["support", "floorF"],
  sprossenwand: ["ladder", "floorB"],
  igelball: ["handN", "back", "hands", "floorF"],
  tuecher: ["handN", "catch", "between", "air", "floorF"],
  schaumstoffwuerfel: ["push", "cargo", "floorF", "floorB"],
  klebeband: ["support", "table", "floorF"],
  kreide: ["support", "handN", "table", "floorF"],
  papier: ["table", "wallItem", "handF", "hands", "floorF"],
  stifte: ["handN", "table", "floorF"],
  knete: ["table", "hands", "floorF"],
  waescheklammern: ["table", "wallItem", "handN", "floorF"],
  pinzette: ["handN", "table", "floorF"],
  perlen: ["hands", "table", "floorF"],
  schere: ["handN", "table", "floorF"],
  becher: ["table", "floorF"],
  loeffel: ["handN", "table", "floorF"],
  zeitung: ["hands", "support", "table", "pull", "floorF"],
  wuerfel: ["table", "floorF", "handN"],
  bildkarten: ["table", "wallItem", "handN", "floorF"],
  trommel: ["drum", "handF", "floorF"],
  musik: ["air"],
  decke: ["cover", "support", "pull", "floorB"],
  stuhl: ["seat", "floorB"],
  tisch: ["floorF"],
  spiegel: ["floorF", "floorB"],
  fuehlsaeckchen: ["table", "handN", "floorF"],
  seifenblasen: ["handN", "air"],
  pipette: ["table", "handN", "floorF"],
  schnuersenkel: ["hands", "table", "floorF"],
  knoepfe: ["jacket", "hands", "table", "floorF"],
  kuscheltier: ["back", "hands", "cargo", "floorF"],
  augenbinde: ["eyes", "floorF"],
  sanduhr: ["table", "floorF"],
  tafel: ["board", "floorF"],
  pfeilkarten: ["wallItem", "table", "handN", "floorF"],
  keilmatte: ["support", "floorF"],
  weichbodenmatte: ["support", "floorF"],
  schaukel: ["support", "belly", "floorB"],
  wackelbrett: ["support", "floorF"],
  pedalo: ["support", "floorF"],
  koordinationsleiter: ["support", "floorF"],
  medizinball: ["hands", "push", "cargo", "back", "floorF"],
  besteck: ["cutlery", "table", "handN", "floorF"],
  schraubglaeser: ["table", "hands", "floorF"],
  lineal: ["table", "handN", "floorF"],
  kleber: ["table", "handN", "floorF"],
  sensorikwanne: ["table", "floorF"],
  stifthalter: ["handN", "table", "floorF"],
  muenzen: ["table", "handN", "floorF"],
};

export type PoseCat = "stand" | "sit" | "floor" | "table" | "climb";

/** Unterlagen, die nur zu bestimmten Posenarten passen (sonst: alle). */
export const SUPPORT_OK: Partial<Record<PropId, readonly PoseCat[]>> = {
  reifen: ["stand", "sit"],
  trampolin: ["stand"],
  pedalo: ["stand"],
  wackelbrett: ["stand", "sit"],
  schaukel: ["sit", "floor"],
  rollbrett: ["sit"],
  bank: ["stand", "sit", "floor"],
  weichbodenmatte: ["stand", "sit", "floor"],
};

/** Höhe, um die eine Unterlage die Figur anhebt. */
export const SUPPORT_H: Partial<Record<PropId, number>> = {
  bank: 17, trampolin: 15, matte: 6, kissen: 8, decke: 3, zeitung: 1.5, rollbrett: 10, papier: 1.5,
  keilmatte: 10, weichbodenmatte: 22, schaukel: 24, wackelbrett: 12, pedalo: 13,
};

/** Sitzhöhe (Oberkante) für Sitzposen. */
export const SEAT_H: Partial<Record<PropId, number>> = {
  stuhl: 17, gymnastikball: 32, bank: 17, kissen: 8, rollbrett: 10,
};

/** Höhe einer Unterlage unter dem Bauch. */
export const BELLY_H: Partial<Record<PropId, number>> = {
  gymnastikball: 32, rollbrett: 10, kissen: 8, bank: 17, schaukel: 24,
};

/** Abstand der Hände, wenn ein Gegenstand mit beiden Händen gehalten wird. */
export const HOLD_W: Partial<Record<PropId, number>> = {
  ball: 15, gymnastikball: 32, luftballon: 17, reifen: 34, tuecher: 22, igelball: 13, zeitung: 26,
  papier: 16, knete: 12, perlen: 16, schnuersenkel: 22, knoepfe: 22, sandsaeckchen: 12, seil: 30,
  decke: 30, trommel: 20, bildkarten: 16, wuerfel: 12, fuehlsaeckchen: 14, kuscheltier: 16,
  kissen: 28, medizinball: 21, schaumstoffwuerfel: 22, schraubglaeser: 14, pfeilkarten: 16, muenzen: 10,
};

export interface Art {
  /** Boden: Ursprung = unten Mitte. flip = Gegenstand steht hinter der Figur. */
  floor: { w: number; h: number; draw: (P: Paint, flip: boolean) => string };
  /** Tisch: Ursprung = unten Mitte auf der Platte. */
  table?: { w: number; draw: (P: Paint) => string };
  /** In einer Hand: Ursprung = Handmitte, a = Richtung des Unterarms. */
  hand?: (P: Paint, a: number) => string;
  /** Mit beiden Händen: Ursprung = Mitte zwischen den Händen. */
  hands?: (P: Paint, w: number) => string;
  /** Unterlage: absolute x-Werte, Boden bei y = 0. */
  support?: (P: Paint, x1: number, x2: number) => string;
  /** Schwebend: Ursprung = Mitte. */
  air?: (P: Paint) => string;
  /** Gegenstand wird über die Hand gezeichnet (Hand steckt darin). */
  overHand?: boolean;
}

// ------------------------------------------------------------------ Grundformen

const rot = (a: number): number => 90 - a; // Zeichnung zeigt nach +x → Richtung a

function ballC(P: Paint, r: number): string {
  return (
    circle(0, 0, r, P.yellow, P.yellowLine, P.sw) +
    path(`M${f(-r * 0.8)} ${f(-r * 0.28)}Q0 ${f(r * 0.45)} ${f(r * 0.8)} ${f(-r * 0.28)}`, "none", P.yellowLine, 1.3)
  );
}

function bigBallC(P: Paint, r: number): string {
  return (
    circle(0, 0, r, P.yellow, P.yellowLine, P.sw) +
    path(`M${f(-r * 0.96)} ${f(-r * 0.1)}Q0 ${f(r * 0.5)} ${f(r * 0.96)} ${f(-r * 0.1)}`, "none", P.yellowLine, 1.4) +
    path(`M${f(-r * 0.2)} ${f(-r * 0.97)}Q${f(r * 0.42)} ${f(-r * 0.2)} ${f(r * 0.1)} ${f(r * 0.4)}`, "none", P.yellowLine, 1.4) +
    path(`M${f(-r * 0.62)} ${f(-r * 0.42)}Q${f(-r * 0.5)} ${f(-r * 0.68)} ${f(-r * 0.2)} ${f(-r * 0.76)}`, "none", "#FFFFFF", 2.4)
  );
}

function igelC(P: Paint, r: number): string {
  let s = "";
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    s += line(Math.cos(a) * (r - 0.5), Math.sin(a) * (r - 0.5), Math.cos(a) * (r + 2.3), Math.sin(a) * (r + 2.3), P.yellowLine, 1.5);
  }
  return s + circle(0, 0, r, P.yellow, P.yellowLine, P.sw) + circle(-2.2, -1.5, 0.9, P.yellowLine) + circle(2, -0.5, 0.9, P.yellowLine) + circle(-0.3, 2.3, 0.9, P.yellowLine);
}

function balloonC(P: Paint): string {
  return (
    ellipse(0, 0, 8, 10, P.yellow, P.yellowLine, P.sw) +
    path("M-1.8 11.6L0 9.6L1.8 11.6Z", P.yellow, P.yellowLine, 1.2) +
    path("M-4.5 -4.5Q-3.6 -7 -1.4 -7.8", "none", "#FFFFFF", 2)
  );
}

function bagC(P: Paint, w = 14, h = 9): string {
  return (
    rect(-w / 2, -h / 2, w, h, 3.5, P.soft, P.line, P.sw) +
    rect(-w / 2 + 2.2, -h / 2 + 2.2, w - 4.4, h - 4.4, 1.8, "none", P.detail, 1, ` stroke-dasharray="1.4 1.8"`)
  );
}

function cone(P: Paint): string {
  return (
    rect(-9, -3, 18, 3.5, 1.6, P.soft, P.line, P.sw) +
    path("M-6.5 -2.6L-1.8 -17Q0 -19.4 1.8 -17L6.5 -2.6Z", P.white, P.line, P.sw) +
    path("M-4.6 -8.5L-3.4 -12.2L3.4 -12.2L4.6 -8.5Z", P.yellow, P.yellowLine, 1)
  );
}

function hoopFlat(P: Paint, rx: number, ry = 5.5): string {
  return ellipse(0, 0, rx, ry, "none", P.yellowLine, 4.8) + ellipse(0, 0, rx, ry, "none", P.yellow, 2.6);
}

function hoopUp(P: Paint, rx: number, ry: number): string {
  return ellipse(0, 0, rx, ry, "none", P.yellowLine, 4.8) + ellipse(0, 0, rx, ry, "none", P.yellow, 2.6);
}

function pillow(P: Paint, w: number, h: number): string {
  const x = w / 2;
  return (
    path(
      `M${f(-x)} -1Q${f(-x - 2.5)} ${f(-h / 2)} ${f(-x + 2)} ${f(-h)}Q0 ${f(-h - 2)} ${f(x - 2)} ${f(-h)}Q${f(x + 2.5)} ${f(-h / 2)} ${f(x)} -1Q0 1.5 ${f(-x)} -1Z`,
      P.white, P.line, P.sw,
    ) + circle(0, -h / 2 - 0.3, 1, P.detail)
  );
}

function cube(_P: Paint, s: number, fill: string, top: string, side: string, stroke: string): string {
  const d = s * 0.32;
  return (
    path(`M${f(s / 2)} 0L${f(s / 2 + d)} ${f(-d)}L${f(s / 2 + d)} ${f(-s - d)}L${f(s / 2)} ${f(-s)}Z`, side, stroke, 1.4) +
    path(`M${f(-s / 2)} ${f(-s)}L${f(-s / 2 + d)} ${f(-s - d)}L${f(s / 2 + d)} ${f(-s - d)}L${f(s / 2)} ${f(-s)}Z`, top, stroke, 1.4) +
    rect(-s / 2, -s, s, s, 1.5, fill, stroke, 1.4)
  );
}

function die(P: Paint, s: number): string {
  const p = s / 4;
  return (
    cube(P, s, P.white, P.softer, P.soft, P.line) +
    circle(-p, -s + p, s * 0.085, P.detail) + circle(0, -s / 2, s * 0.085, P.detail) + circle(p, -p, s * 0.085, P.detail)
  );
}

function cup(_P: Paint, fill: string, stroke: string): string {
  return path("M-6.2 -12.5L6.2 -12.5L4.6 0L-4.6 0Z", fill, stroke, 1.5) + line(-6.2, -12.5, 6.2, -12.5, stroke, 2.4);
}

function cups(P: Paint): string {
  return at(-6.6, 0, cup(P, P.white, P.line)) + at(6.6, 0, cup(P, P.white, P.line)) + at(0, -12.8, cup(P, P.yellow, P.yellowLine));
}

function pencil(P: Paint, len = 19): string {
  const b = len - 6;
  return (
    rect(-len / 2, -2, b, 4, 1.2, P.yellow, P.yellowLine, 1.2) +
    path(`M${f(-len / 2 + b)} -2L${f(len / 2)} 0L${f(-len / 2 + b)} 2Z`, P.white, P.line, 1.2) +
    path(`M${f(len / 2 - 1.8)} -0.7L${f(len / 2)} 0L${f(len / 2 - 1.8)} 0.7Z`, P.detail, P.detail, 0.8)
  );
}

function scissors(P: Paint): string {
  return (
    path("M-2 -1.9L12 0.6L-0.5 0.6Z", P.white, P.detail, 1.1) +
    path("M-2 1.9L12 -0.6L-0.5 -0.6Z", P.white, P.detail, 1.1) +
    ellipse(-6, -3, 3.4, 2.5, "none", P.detail, 1.8) +
    ellipse(-6, 3, 3.4, 2.5, "none", P.detail, 1.8) +
    circle(0, 0, 0.9, P.detail)
  );
}

function tweezers(P: Paint): string {
  return path("M-4 -0.8L11 -2.6M-4 0.8L11 2.6", "none", P.detail, 1.6) + line(-4.5, 0, -3, 0, P.detail, 2.4) + circle(12.2, 0, 1.9, P.yellow, P.yellowLine, 1);
}

function bowl(P: Paint, items: "beads" | "pompons" | "water"): string {
  let s = "";
  if (items === "water") s += ellipse(0, -6, 7.6, 1.8, P.glass, P.line, 1);
  else {
    const fills = [P.yellow, P.white, P.yellow];
    [-4, 0, 4].forEach((x, i) => (s += circle(x, i === 1 ? -8.6 : -7.2, items === "beads" ? 2 : 2.4, fills[i], i === 1 ? P.line : P.yellowLine, 1.1)));
  }
  return s + path("M-9 -6Q-9 0 0 0Q9 0 9 -6Z", P.white, P.line, P.sw);
}

function spoon(P: Paint): string {
  return line(-1, 0, 11, 0, P.detail, 2.2) + ellipse(15, 0, 4.6, 2.4, P.white, P.detail, 1.3) + circle(15, -3.6, 2.6, P.yellow, P.yellowLine, 1.1);
}

function sheetFlat(P: Paint, w: number, scribble: boolean): string {
  const x = w / 2;
  let s = path(`M${f(-x)} 0L${f(x - 3)} 0L${f(x)} -5L${f(-x + 3)} -5Z`, P.white, P.line, 1.5);
  if (scribble) s += path(`M${f(-x + 5)} -2.2Q${f(-x + 8)} -4.6 ${f(-x + 10)} -2.4T${f(-x + 15)} -2.6`, "none", P.mark, 1.4);
  return s;
}

function sheetUp(P: Paint, w: number, h: number, kind: "cut" | "text" | "plain"): string {
  let s = rect(-w / 2, -h / 2, w, h, 1.5, P.white, P.line, 1.5);
  if (kind === "cut") s += path(`M${f(-w / 2 + 2)} ${f(h * 0.12)}Q${f(0)} ${f(-h * 0.3)} ${f(w / 2 - 2)} ${f(h * 0.1)}`, "none", P.detail, 1, ` stroke-dasharray="1.6 1.6"`);
  if (kind === "text") {
    s += line(0, -h / 2 + 1, 0, h / 2 - 1, P.line, 1);
    for (let i = 0; i < 3; i++) {
      const y = -h / 2 + 4 + i * 4;
      s += line(-w / 2 + 2.5, y, -2.5, y, P.detail, 1) + line(2.5, y, w / 2 - 2.5, y, P.detail, 1);
    }
  }
  return s;
}

function cards(P: Paint): string {
  const one = (icon: string) => rect(-6, -16, 12, 16, 2, P.white, P.line, 1.4) + icon;
  return (
    at(0, 0, one(path("M-2.6 -5.5L0 -10.5L2.6 -5.5Z", P.soft, P.detail, 1)), 1, -16) +
    at(0, 0, one(rect(-2.5, -10.5, 5, 5, 1, P.soft, P.detail, 1)), 1, 16) +
    at(0, 0, one(circle(0, -8, 2.8, P.yellow, P.yellowLine, 1)))
  );
}

function clothespin(P: Paint, fill: string, stroke: string): string {
  return rect(-2.3, -11, 2.1, 11, 1, fill, stroke, 1) + rect(0.2, -11, 2.1, 11, 1, fill, stroke, 1) + circle(0, -6.5, 1.2, P.white, P.detail, 0.8);
}

function lacingCard(P: Paint): string {
  const holes: Pt[] = [{ x: -7, y: -11 }, { x: 0, y: -12 }, { x: 7, y: -11 }, { x: 7, y: -4 }, { x: 0, y: -3 }, { x: -7, y: -4 }];
  let s = rect(-11, -15, 22, 15, 2.5, P.white, P.line, 1.5);
  for (const h of holes) s += circle(h.x, h.y, 1.1, P.soft, P.detail, 0.8);
  s += poly(holes.slice(0, 5), P.yellowLine, 1.6) + path("M0 -3Q-3 3 -8 4", "none", P.yellowLine, 1.6);
  return s;
}

function shirt(P: Paint): string {
  return (
    path("M-5 -10L-11 -7L-14 -1L-10.5 0.8L-8 -2.5L-8 10L8 10L8 -2.5L10.5 0.8L14 -1L11 -7L5 -10Q0 -6.5 -5 -10Z", P.white, P.line, 1.5) +
    line(0, -7.6, 0, 10, P.line, 1.1) +
    circle(0, -3.5, 1.5, P.yellow, P.yellowLine, 0.8) + circle(0, 1.5, 1.5, P.yellow, P.yellowLine, 0.8) + circle(0, 6.5, 1.5, P.yellow, P.yellowLine, 0.8)
  );
}

function feelBag(P: Paint): string {
  return (
    path("M-9 0Q-11.5 -9 -5 -13L-4.2 -15.5Q0 -17.5 4.2 -15.5L5 -13Q11.5 -9 9 0Q0 2 -9 0Z", P.soft, P.line, P.sw) +
    path("M-4.6 -13.4Q0 -11.8 4.6 -13.4", "none", P.detail, 1.2) +
    path("M4 -13Q8 -15 9 -11", "none", P.detail, 1.2) +
    path("M-2 -8Q-2 -10 0 -10Q2 -10 2 -8Q2 -6.5 0 -6L0 -4.5", "none", P.detail, 1.2) + circle(0, -2.4, 0.7, P.detail)
  );
}

function bubbles(P: Paint): string {
  const b = (x: number, y: number, r: number) =>
    circle(x, y, r, P.glass, P.line, 1.2, ` fill-opacity="0.7"`) + path(`M${f(x - r * 0.55)} ${f(y - r * 0.15)}Q${f(x - r * 0.5)} ${f(y - r * 0.55)} ${f(x - r * 0.1)} ${f(y - r * 0.62)}`, "none", "#FFFFFF", 1.2);
  return b(0, 0, 5) + b(11, -7, 3.6) + b(3, -14, 2.6) + b(15, 3, 2.4) + b(-6, -10, 2);
}

function notes(P: Paint): string {
  const c = P.mono ? P.detail : P.motion;
  return (
    ellipse(-7, 4, 3.3, 2.4, c, undefined, undefined, ` transform="rotate(-20 -7 4)"`) +
    line(-4, 3.2, -4, -9, c, 1.5) + path("M-4 -9Q0 -7.5 0.5 -3.5", "none", c, 1.5) +
    ellipse(5, 0, 3, 2.2, c, undefined, undefined, ` transform="rotate(-20 5 0)"`) +
    ellipse(14, -2, 3, 2.2, c, undefined, undefined, ` transform="rotate(-20 14 -2)"`) +
    line(7.7, -0.8, 7.7, -12, c, 1.5) + line(16.7, -2.8, 16.7, -14, c, 1.5) + line(7.7, -12, 16.7, -14, c, 2.8)
  );
}

function drumC(P: Paint): string {
  return (
    path("M-13 -16L-13 -2.5Q0 2.5 13 -2.5L13 -16Z", P.yellowLight, P.yellowLine, P.sw) +
    path("M-13 -12L-8.7 -4L-4.3 -12L0 -4L4.3 -12L8.7 -4L13 -12", "none", P.yellowLine, 1.1) +
    ellipse(0, -16, 13, 4, P.white, P.line, P.sw)
  );
}

function tambourine(P: Paint): string {
  let s = circle(0, 0, 8.5, P.white, P.line, P.sw) + circle(0, 0, 6.3, P.softer, P.line, 1);
  for (const a of [30, 120, 210, 300]) {
    const r = (a * Math.PI) / 180;
    s += circle(Math.cos(r) * 8.5, Math.sin(r) * 8.5, 1.8, P.yellow, P.yellowLine, 0.9);
  }
  return s;
}

function scarf(P: Paint): string {
  return path("M0 0C7 6 -3 14 4 24L14 21C7 13 15 6 9 -1Z", P.yellowLight, P.yellowLine, 1.4);
}

function chalk(P: Paint): string {
  return rect(-5, -1.7, 10, 3.4, 1.5, P.white, P.line, 1.3);
}

function tapeRoll(P: Paint): string {
  return circle(0, 0, 5.4, P.yellow, P.yellowLine, 1.4) + circle(0, 0, 2.6, P.white, P.yellowLine, 1.1);
}

function pipetteC(P: Paint): string {
  return ellipse(0, -5.5, 2.6, 3.8, P.yellow, P.yellowLine, 1.1) + rect(-1.1, -2, 2.2, 13, 1, P.white, P.line, 1.1) + path("M0 13.5Q1.6 16 0 17Q-1.6 16 0 13.5Z", P.glass, P.detail, 0.9);
}

function dough(P: Paint): string {
  return (
    path("M-10 0Q-12 -6.5 -5 -7.5Q-1 -12 4.5 -8Q10 -7 8.5 0Q0 1.5 -10 0Z", P.yellowLight, P.yellowLine, 1.4) +
    rect(6, -3.2, 15, 3.4, 1.7, P.yellowLight, P.yellowLine, 1.2)
  );
}

function newspaperFlat(P: Paint, w: number): string {
  const x = w / 2;
  let s = path(`M${f(-x)} 0L${f(x - 4)} 0L${f(x)} -5L${f(-x + 4)} -5Z`, P.white, P.line, 1.4);
  s += line(-x + 5, -2.5, -2, -2.5, P.detail, 0.9) + line(2, -2.5, x - 5, -2.5, P.detail, 0.9);
  return s;
}

/** Stuhl in Seitenansicht (Rücken links, Blick nach rechts). top = Sitzoberkante (Mitte). */
export function drawChair(P: Paint, top: Pt, ground: number): string {
  const x = top.x;
  const y = top.y;
  return (
    rect(x - 15, y - 25, 4, 25 + ground - y, 2, P.white, P.line, P.sw) +
    rect(x + 7, y + 2, 4, ground - y - 2, 2, P.white, P.line, P.sw) +
    rect(x - 16, y - 24, 6, 11, 2.5, P.white, P.line, P.sw) +
    rect(x - 15, y, 27, 4.5, 2, P.white, P.line, P.sw)
  );
}

/** Langbank zwischen x1 und x2, Oberkante h über dem Boden. */
export function drawBench(P: Paint, x1: number, x2: number, h: number): string {
  const leg = (x: number) => path(`M${f(x - 4.5)} ${f(-h + 5)}L${f(x - 7)} 0L${f(x + 7)} 0L${f(x + 4.5)} ${f(-h + 5)}Z`, P.soft, P.line, P.sw);
  const inset = Math.min(14, (x2 - x1) / 4);
  return leg(x1 + inset) + leg(x2 - inset) + rect(x1, -h, x2 - x1, 5.5, 2.2, P.white, P.line, P.sw);
}

export interface TableGeom { x1: number; x2: number; top: number; legInset: number }

/** Tisch mit leicht sichtbarer Platte. Gegenstände stehen auf y = top - 3. */
export function drawTable(P: Paint, t: TableGeom, ground: number): string {
  const legH = ground - t.top - 4;
  return (
    rect(t.x1 + t.legInset, t.top + 3, 4.5, legH, 2, P.white, P.line, P.sw) +
    rect(t.x2 - 9, t.top + 3, 4.5, legH, 2, P.white, P.line, P.sw) +
    path(`M${f(t.x1 + 3)} ${f(t.top - 6)}L${f(t.x2 - 3)} ${f(t.top - 6)}L${f(t.x2)} ${f(t.top)}L${f(t.x1)} ${f(t.top)}Z`, P.softer, P.line, P.sw) +
    rect(t.x1, t.top, t.x2 - t.x1, 4.5, 1.8, P.white, P.line, P.sw)
  );
}

export const LADDER = { rung: 13, rungs: 10, half: 26 } as const;

/** Sprossenwand, Ursprung = unten Mitte. */
export function drawLadder(P: Paint): string {
  const h = LADDER.rung * LADDER.rungs + 8;
  let s = "";
  for (let i = 1; i <= LADDER.rungs; i++) {
    const y = -i * LADDER.rung;
    s += line(-LADDER.half, y, LADDER.half, y, P.line, 4.4) + line(-LADDER.half, y, LADDER.half, y, P.white, 2.2);
  }
  return rect(-LADDER.half - 4, -h, 6, h, 2.5, P.white, P.line, P.sw) + rect(LADDER.half - 2, -h, 6, h, 2.5, P.white, P.line, P.sw) + s;
}

/** Sitzgelegenheit unter dem Becken. top = Mitte der Sitzoberkante. */
export function drawSeat(P: Paint, id: PropId, top: Pt, ground: number): string {
  const h = ground - top.y;
  switch (id) {
    case "gymnastikball":
      return at(top.x, top.y + h / 2, bigBallC(P, h / 2));
    case "kissen":
      return at(top.x, ground, pillow(P, 30, h));
    case "bank":
      return at(0, ground, drawBench(P, top.x - 32, top.x + 14, h));
    case "rollbrett":
      return at(top.x, ground, board(P, 40));
    default:
      return drawChair(P, top, ground);
  }
}

/** Unterlage unter dem Rumpf (Bauchlage). top = Mitte der Oberkante. */
export function drawBelly(P: Paint, id: PropId, top: Pt, ground: number, span: [number, number]): string {
  const h = ground - top.y;
  switch (id) {
    case "gymnastikball":
      return at(top.x, top.y + h / 2, bigBallC(P, h / 2));
    case "kissen":
      return at(top.x, ground, pillow(P, 34, h));
    case "bank":
      return at(0, ground, drawBench(P, span[0], span[1], h));
    case "schaukel":
      return at(0, ground, swing(P, span[0], span[1], h));
    default:
      return at(top.x, ground, board(P, 40));
  }
}

function board(P: Paint, w: number): string {
  return rect(-w / 2, -10, w, 5.2, 2.6, P.white, P.line, P.sw) + circle(-w / 2 + 7, -2.8, 2.8, P.soft, P.detail, 1.2) + circle(w / 2 - 7, -2.8, 2.8, P.soft, P.detail, 1.2);
}

export function drawPillow(P: Paint, under: Pt, ground: number): string {
  return at(under.x, ground, pillow(P, 26, Math.max(6, ground - under.y)));
}

export function drawCover(P: Paint, x1: number, x2: number, top: number, ground: number): string {
  const d =
    `M${f(x1)} ${f(ground)}Q${f(x1 - 2)} ${f(top)} ${f(x1 + 8)} ${f(top)}L${f(x2 - 8)} ${f(top + 1)}` +
    `Q${f(x2 + 1)} ${f(top + 1)} ${f(x2 + 2)} ${f(ground)}Z`;
  return path(d, P.soft, P.line, P.sw) + line(x1 + 6, top + 4, x2 - 6, top + 5, P.line, 1.2, ` stroke-dasharray="2 3"`);
}

/** Springseil von Hand zu Hand, unter den Füßen hindurch. */
export function drawRope(P: Paint, a: Pt, b: Pt, lowY: number): string {
  const cy = 2 * lowY - (a.y + b.y) / 2;
  const cx = (a.x + b.x) / 2;
  return (
    path(`M${f(a.x)} ${f(a.y)}Q${f(cx)} ${f(cy)} ${f(b.x)} ${f(b.y)}`, "none", P.detail, 2.2) +
    rect(a.x - 1.8, a.y - 4, 3.6, 8, 1.6, P.yellow, P.yellowLine, 1) +
    rect(b.x - 1.8, b.y - 4, 3.6, 8, 1.6, P.yellow, P.yellowLine, 1)
  );
}

/** Seil zwischen zwei Händen (Partnerübung). */
export function drawSlackRope(P: Paint, a: Pt, b: Pt): string {
  return path(`M${f(a.x)} ${f(a.y)}Q${f((a.x + b.x) / 2)} ${f((a.y + b.y) / 2 + 12)} ${f(b.x)} ${f(b.y)}`, "none", P.detail, 2.4);
}

// ------------------------------------------------------------------ Katalog

export const ART: Record<PropId, Art> = {
  matte: {
    floor: { w: 42, h: 11, draw: (P) => rect(-20, -11, 40, 5.5, 2.2, P.soft, P.line, P.sw) + rect(-20, -5.5, 40, 5.5, 2.2, P.soft, P.line, P.sw) },
    support: (P, x1, x2) => {
      let s = rect(x1, -6, x2 - x1, 6, 2.5, P.soft, P.line, P.sw);
      const n = Math.max(1, Math.round((x2 - x1) / 30));
      for (let i = 1; i < n; i++) {
        const x = x1 + ((x2 - x1) * i) / n;
        s += line(x, -5, x, -1, P.line, 1.2);
      }
      return s;
    },
  },
  bank: {
    floor: { w: 52, h: 17, draw: (P) => drawBench(P, -26, 26, 17) },
    support: (P, x1, x2) => drawBench(P, x1, x2, 17),
  },
  reifen: {
    floor: { w: 48, h: 8, draw: (P) => at(0, -3, hoopFlat(P, 21)) },
    support: (P, x1, x2) => at((x1 + x2) / 2, -0.5, hoopFlat(P, (x2 - x1) / 2)),
    hands: (P, w) => hoopUp(P, 8, w / 2 + 1),
    hand: (P) => at(0, 15, hoopUp(P, 7, 16)),
  },
  ball: {
    floor: { w: 18, h: 15, draw: (P) => at(0, -7.5, ballC(P, 7.5)) },
    hand: (P, a) => at(Math.sin((a * Math.PI) / 180) * 4, Math.cos((a * Math.PI) / 180) * 4, ballC(P, 7.5)),
    hands: (P) => ballC(P, 7.5),
    air: (P) => ballC(P, 7.5),
  },
  gymnastikball: {
    floor: { w: 34, h: 32, draw: (P) => at(0, -16, bigBallC(P, 16)) },
    hands: (P) => bigBallC(P, 16),
  },
  luftballon: {
    floor: { w: 20, h: 34, draw: (P) => at(0, -22, balloonC(P)) + path("M0 -10.4Q-3 -5 0 0", "none", P.detail, 1) },
    hand: (P) => path("M0 0Q-4 -9 3 -16Q6 -19 5 -21", "none", P.detail, 1) + at(5, -32.5, balloonC(P)),
    hands: (P) => balloonC(P),
    air: (P) => balloonC(P) + path("M0 11.6Q3 17 0 22", "none", P.detail, 1),
  },
  seil: {
    floor: { w: 30, h: 7, draw: (P) => ellipse(0, -3.5, 12, 3.5, "none", P.detail, 2.2) + ellipse(0, -3.5, 7.5, 2.2, "none", P.detail, 2.2) + rect(9, -2, 7, 3.4, 1.6, P.yellow, P.yellowLine, 1) },
    support: (P, x1, x2) => {
      const m = (x1 + x2) / 2;
      return path(`M${f(x1)} -1.2Q${f((x1 + m) / 2)} -3 ${f(m)} -1.2T${f(x2)} -1.2`, "none", P.detail, 2.6);
    },
  },
  kegel: {
    floor: { w: 40, h: 19, draw: (P) => at(-10, 0, cone(P)) + at(10, 0, cone(P)) },
  },
  tunnel: {
    floor: {
      w: 84,
      h: 40,
      draw: (P, flip) => {
        let s = path("M-34 -40L34 -40Q44 -40 44 -20Q44 0 34 0L-34 0Z", P.white, P.line, P.sw);
        for (const x of [-20, -6, 8, 22]) s += path(`M${x} -40Q${x + 5} -20 ${x} 0`, "none", P.line, 1.3);
        s += ellipse(-34, -20, 9, 20, P.soft, P.line, P.sw) + ellipse(-33, -20, 5.5, 15, P.shadow, P.line, 1);
        return flip ? `<g transform="scale(-1 1)">${s}</g>` : s;
      },
    },
  },
  sandsaeckchen: {
    floor: { w: 16, h: 9, draw: (P) => at(0, -4.5, bagC(P)) },
    hand: (P, a) => at(Math.sin((a * Math.PI) / 180) * 3, Math.cos((a * Math.PI) / 180) * 3, bagC(P)),
    hands: (P) => bagC(P),
    air: (P) => at(0, 0, bagC(P), 1, -15),
  },
  kissen: {
    floor: { w: 32, h: 11, draw: (P) => pillow(P, 28, 10) },
    support: (P, x1, x2) => at((x1 + x2) / 2, 0, pillow(P, x2 - x1, 8)),
    hands: (P, w) => at(0, 5, pillow(P, w, 10)),
  },
  rollbrett: {
    floor: { w: 42, h: 10, draw: (P) => board(P, 40) },
    support: (P, x1, x2) => at((x1 + x2) / 2, 0, board(P, Math.max(40, x2 - x1))),
  },
  trampolin: {
    floor: { w: 66, h: 15, draw: (P) => trampoline(P) },
    support: (P, x1, x2) => at((x1 + x2) / 2, 0, trampoline(P)),
  },
  sprossenwand: {
    floor: { w: 60, h: 138, draw: (P) => drawLadder(P) },
  },
  igelball: {
    floor: { w: 18, h: 16, draw: (P) => at(0, -8, igelC(P, 6.5)) },
    hand: (P, a) => at(Math.sin((a * Math.PI) / 180) * 3.5, Math.cos((a * Math.PI) / 180) * 3.5, igelC(P, 6.5)),
    hands: (P) => igelC(P, 6.5),
  },
  tuecher: {
    floor: { w: 24, h: 6, draw: (P) => path("M-11 0Q-6 -7 0 -5Q6 -8 11 0Z", P.yellowLight, P.yellowLine, 1.4) },
    hand: (P) => scarf(P),
    hands: (P, w) => path(`M${f(-w / 2)} 0Q0 -4 ${f(w / 2)} 0Q${f(w / 2 + 2)} 10 ${f(w / 2 - 3)} 20Q0 17 ${f(-w / 2 + 3)} 21Q${f(-w / 2 - 2)} 10 ${f(-w / 2)} 0Z`, P.yellowLight, P.yellowLine, 1.4),
    air: (P) => at(-6, -10, scarf(P), 1, -35),
    table: { w: 30, draw: (P) => path("M-14 0Q-13 -9 -4 -10Q4 -12 10 -8Q15 -5 14 0Z", P.yellowLight, P.yellowLine, 1.4) },
  },
  schaumstoffwuerfel: {
    floor: { w: 30, h: 36, draw: (P) => at(-2, 0, cube(P, 19, P.yellow, P.yellowLight, "#F7CC5E", P.yellowLine)) + at(0, -19, cube(P, 13, P.white, P.softer, P.soft, P.line)) },
  },
  klebeband: {
    floor: { w: 28, h: 11, draw: (P) => rect(-14, -1.6, 18, 2.4, 1, P.yellow, P.yellowLine, 1) + at(8, -5.6, tapeRoll(P)) },
    table: { w: 12, draw: (P) => at(0, -5.4, tapeRoll(P)) },
    hand: (P) => tapeRoll(P),
    support: (P, x1, x2) => rect(x1, -1.6, x2 - x1 - 12, 2.6, 1.2, P.yellow, P.yellowLine, 1) + at(x2 - 5, -5.6, tapeRoll(P)),
  },
  kreide: {
    floor: { w: 26, h: 6, draw: (P) => path("M-12 -1L2 -1L4 -4L-10 -4Z", "none", P.chalk, 1.4) + at(8, -1.8, chalk(P), 1, -20) },
    table: { w: 12, draw: (P) => at(0, -1.8, chalk(P)) },
    hand: (P, a) => at(0, 0, chalk(P), 1, rot(a)),
    support: (P, x1, x2) => {
      let s = "";
      const n = Math.max(2, Math.round((x2 - x1) / 24));
      const w = (x2 - x1) / n;
      for (let i = 0; i < n; i++) {
        const a = x1 + i * w;
        s += path(`M${f(a)} 1.5L${f(a + w - 3)} 1.5L${f(a + w)} -3L${f(a + 3)} -3Z`, "none", P.chalk, 1.9);
      }
      return s;
    },
  },
  papier: {
    floor: { w: 30, h: 5, draw: (P) => sheetFlat(P, 28, false) },
    table: { w: 30, draw: (P) => sheetFlat(P, 28, true) },
    hand: (P) => at(7, -8, sheetUp(P, 15, 19, "cut")),
    hands: (P, w) => sheetUp(P, w + 2, w * 1.2, "plain"),
    support: (P, x1, x2) => at((x1 + x2) / 2, 0, sheetFlat(P, x2 - x1, false)),
  },
  stifte: {
    floor: { w: 22, h: 7, draw: (P) => at(0, -2.2, pencil(P)) + at(2, -6.4, pencil(P, 16)) },
    table: { w: 22, draw: (P) => at(0, -2.2, pencil(P)) + at(3, -5.6, pencil(P, 16)) },
    hand: () => "",
  },
  knete: {
    floor: { w: 30, h: 9, draw: (P) => at(-5, 0, dough(P)) },
    table: { w: 30, draw: (P) => at(-5, 0, dough(P)) },
    hands: (P) => ellipse(0, 1, 7, 5, P.yellowLight, P.yellowLine, 1.4),
  },
  waescheklammern: {
    floor: { w: 26, h: 16, draw: (P) => pinsCard(P) },
    table: { w: 26, draw: (P) => pinsCard(P) },
    hand: (P, a) => at(0, 0, clothespin(P, P.yellow, P.yellowLine), 1, rot(a) - 90),
  },
  pinzette: {
    floor: { w: 22, h: 9, draw: (P) => bowl(P, "pompons") },
    table: { w: 22, draw: (P) => bowl(P, "pompons") },
    hand: (P, a) => at(0, 0, tweezers(P), 1, rot(a)),
  },
  perlen: {
    floor: { w: 22, h: 9, draw: (P) => bowl(P, "beads") },
    table: { w: 22, draw: (P) => bowl(P, "beads") },
    hands: (P, w) => {
      const x = w / 2;
      let s = path(`M${f(-x)} 0Q0 16 ${f(x)} 0`, "none", P.detail, 1.4);
      const fill = [P.yellow, P.white, P.yellow, P.white];
      [0.3, 0.45, 0.6, 0.75].forEach((t, i) => {
        const bx = -x + 2 * x * t;
        const by = 2 * (1 - t) * t * 16;
        s += circle(bx, by, 2.8, fill[i], i % 2 ? P.line : P.yellowLine, 1);
      });
      return s;
    },
  },
  schere: {
    floor: { w: 22, h: 8, draw: (P) => at(0, -3.5, scissors(P)) },
    table: { w: 22, draw: (P) => at(0, -3.5, scissors(P)) },
    hand: (P, a) => at(0, 0, scissors(P), 1.25, rot(a)),
    overHand: true,
  },
  becher: {
    floor: { w: 28, h: 26, draw: (P) => cups(P) },
    table: { w: 24, draw: (P) => at(0, 0, cups(P), 0.8) },
    hand: (P) => at(0, 6, cup(P, P.white, P.line)),
  },
  loeffel: {
    floor: { w: 34, h: 9, draw: (P) => at(-9, 0, bowl(P, "beads")) + at(4, -2, spoon(P), 0.8) },
    table: { w: 34, draw: (P) => at(-9, 0, bowl(P, "beads")) + at(4, -2, spoon(P), 0.8) },
    hand: () => "",
  },
  zeitung: {
    floor: { w: 32, h: 5, draw: (P) => newspaperFlat(P, 30) },
    table: { w: 30, draw: (P) => newspaperFlat(P, 28) },
    hand: (P) => at(4, 4, sheetUp(P, 13, 16, "text")),
    hands: (P, w) => sheetUp(P, w + 2, 18, "text"),
    support: (P, x1, x2) => at((x1 + x2) / 2, 0, newspaperFlat(P, x2 - x1)),
  },
  wuerfel: {
    floor: { w: 22, h: 22, draw: (P) => die(P, 16) },
    table: { w: 14, draw: (P) => die(P, 10) },
    hand: (P) => at(0, 5, die(P, 10)),
  },
  bildkarten: {
    floor: { w: 28, h: 18, draw: (P) => cards(P) },
    table: { w: 24, draw: (P) => at(0, 0, cards(P), 0.85) },
    hand: (P) => at(0, 2, rect(-6, -16, 12, 16, 2, P.white, P.line, 1.4) + circle(0, -8, 2.8, P.yellow, P.yellowLine, 1)),
    hands: (P) => at(0, 8, rect(-7, -16, 14, 18, 2, P.white, P.line, 1.4) + circle(0, -7, 3, P.yellow, P.yellowLine, 1)),
  },
  trommel: {
    floor: { w: 30, h: 21, draw: (P) => drumC(P) },
    hand: (P, a) => at(Math.sin((a * Math.PI) / 180) * 5, Math.cos((a * Math.PI) / 180) * 5, tambourine(P)),
    hands: (P) => tambourine(P),
  },
  musik: {
    floor: { w: 20, h: 36, draw: (P) => rect(-8, -17, 16, 17, 2.5, P.white, P.line, P.sw) + circle(0, -6.5, 4, P.soft, P.line, 1.2) + circle(0, -13, 1.8, P.soft, P.line, 1) + at(-2, -27, notes(P), 0.7) },
    air: (P) => notes(P),
  },
  decke: {
    floor: { w: 36, h: 10, draw: (P) => rect(-17, -10, 34, 5, 2.5, P.soft, P.line, P.sw) + rect(-17, -5, 34, 5, 2.5, P.soft, P.line, P.sw) },
    support: (P, x1, x2) => path(`M${f(x1)} 0Q${f(x1 - 3)} -1.5 ${f(x1 + 2)} -3L${f(x2 - 2)} -3Q${f(x2 + 3)} -1.5 ${f(x2)} 0Z`, P.soft, P.line, P.sw),
  },
  stuhl: {
    floor: { w: 30, h: 42, draw: (P) => drawChair(P, { x: 0, y: -18 }, 0) },
  },
  tisch: {
    floor: { w: 54, h: 34, draw: (P) => drawTable(P, { x1: -26, x2: 26, top: -32, legInset: 4 }, 0) },
  },
  spiegel: {
    floor: {
      w: 34,
      h: 84,
      draw: (P) =>
        rect(-12, -4, 24, 4, 2, P.soft, P.line, P.sw) +
        rect(-15, -84, 30, 80, 8, P.white, P.line, P.sw) +
        rect(-11, -80, 22, 72, 6, P.glass, P.line, 1.2) +
        line(-6, -58, 3, -69, "#FFFFFF", 2.6) + line(-6, -47, 6, -61, "#FFFFFF", 2.6),
    },
  },
  fuehlsaeckchen: {
    floor: { w: 22, h: 17, draw: (P) => feelBag(P) },
    table: { w: 22, draw: (P) => feelBag(P) },
    hand: (P) => at(1, 9, feelBag(P)),
    overHand: true,
  },
  seifenblasen: {
    floor: { w: 26, h: 26, draw: (P) => rect(-4, -12, 8, 12, 2, P.glass, P.line, 1.4) + at(4, -24, bubbles(P), 0.7) },
    hand: (P, a) => at(0, 0, line(0, 0, 9, 0, P.detail, 1.5) + circle(12.3, 0, 3.3, "none", P.detail, 1.4), 1, rot(a)),
    air: (P) => bubbles(P),
  },
  pipette: {
    floor: { w: 22, h: 22, draw: (P) => bowl(P, "water") + at(3, -14, pipetteC(P), 0.8) },
    table: { w: 22, draw: (P) => bowl(P, "water") + at(3, -14, pipetteC(P), 0.8) },
    hand: (P) => pipetteC(P),
  },
  schnuersenkel: {
    floor: { w: 24, h: 15, draw: (P) => lacingCard(P) },
    table: { w: 24, draw: (P) => lacingCard(P) },
    hands: (P) => at(0, 7, lacingCard(P)),
  },
  knoepfe: {
    floor: { w: 30, h: 20, draw: (P) => at(0, -10, shirt(P)) },
    table: { w: 26, draw: (P) => at(0, -8, shirt(P), 0.8) },
    hands: (P) => at(0, 7, shirt(P)),
  },
  kuscheltier: {
    floor: { w: 22, h: 26, draw: (P) => at(0, -14, teddy(P)) },
    hands: (P) => teddy(P),
    hand: (P) => at(2, 8, teddy(P), 0.85),
  },
  augenbinde: {
    floor: { w: 24, h: 6, draw: (P) => path("M-11 -1Q0 -6 11 -1L11 1.5Q0 -3 -11 1.5Z", P.soft, P.line, 1.3) },
  },
  sanduhr: {
    floor: { w: 18, h: 19, draw: (P) => hourglass(P) },
    table: { w: 16, draw: (P) => hourglass(P) },
    hand: (P) => at(0, 9, hourglass(P), 0.8),
  },
  tafel: {
    floor: { w: 60, h: 102, draw: (P) => easel(P) },
  },
  pfeilkarten: {
    floor: { w: 28, h: 18, draw: (P) => arrowCards(P) },
    table: { w: 24, draw: (P) => at(0, 0, arrowCards(P), 0.85) },
    hand: (P) => at(0, 2, rect(-6, -16, 12, 16, 2, P.white, P.line, 1.4) + at(0, -8, arrow(P))),
    hands: (P) => at(0, 8, rect(-7, -16, 14, 18, 2, P.white, P.line, 1.4) + at(0, -7, arrow(P))),
  },
  keilmatte: {
    floor: { w: 66, h: 21, draw: (P) => wedge(P, -32, 32, 20) },
    support: (P, x1, x2) => wedge(P, x1, x2, 20),
  },
  weichbodenmatte: {
    floor: { w: 72, h: 22, draw: (P) => softMat(P, -35, 35) },
    support: (P, x1, x2) => softMat(P, x1, x2),
  },
  schaukel: {
    floor: { w: 34, h: 150, draw: (P) => swing(P, -14, 14, 26) },
    support: (P, x1, x2) => swing(P, x1, x2, 24),
  },
  wackelbrett: {
    floor: { w: 46, h: 12, draw: (P) => wobble(P, -22, 22) },
    support: (P, x1, x2) => wobble(P, x1, x2),
  },
  pedalo: {
    floor: { w: 48, h: 13, draw: (P) => pedaloC(P, 0) },
    support: (P, x1, x2) => pedaloC(P, (x1 + x2) / 2),
  },
  koordinationsleiter: {
    floor: { w: 62, h: 5, draw: (P) => agility(P, -30, 30) },
    support: (P, x1, x2) => agility(P, x1, x2),
  },
  medizinball: {
    floor: { w: 22, h: 20, draw: (P) => at(0, -10, medBall(P)) },
    hand: (P, a) => at(Math.sin((a * Math.PI) / 180) * 6, Math.cos((a * Math.PI) / 180) * 6, medBall(P)),
    hands: (P) => medBall(P),
  },
  besteck: {
    floor: { w: 30, h: 7, draw: (P) => plateSet(P) },
    table: { w: 30, draw: (P) => plateSet(P) },
    hand: (P, a) => at(0, 0, knife(P), 1, rot(a)),
  },
  schraubglaeser: {
    floor: { w: 30, h: 18, draw: (P) => jars(P) },
    table: { w: 30, draw: (P) => jars(P) },
    hands: (P) => at(0, 7, jar(P, false)) + at(6, -6, rect(-6.8, -2.2, 13.6, 4.5, 1.6, P.yellow, P.yellowLine, 1.2), 1, 20),
  },
  lineal: {
    floor: { w: 32, h: 4, draw: (P) => at(0, -2, ruler(P)) },
    table: { w: 32, draw: (P) => at(0, -2, ruler(P)) },
    hand: (P, a) => at(0, 0, ruler(P), 1, rot(a)),
  },
  kleber: {
    floor: { w: 10, h: 18, draw: (P) => glue(P) },
    table: { w: 10, draw: (P) => glue(P) },
    hand: (P) => at(0, 8, glue(P)),
  },
  sensorikwanne: {
    floor: { w: 44, h: 16, draw: (P) => tub(P) },
    table: { w: 36, draw: (P) => at(0, 0, tub(P), 0.8) },
  },
  stifthalter: {
    floor: { w: 22, h: 6, draw: (P) => at(0, -3, gripPencil(P)) },
    table: { w: 22, draw: (P) => at(0, -3, gripPencil(P)) },
    hand: () => "",
  },
  muenzen: {
    floor: { w: 22, h: 12, draw: (P) => coins(P) },
    table: { w: 22, draw: (P) => coins(P) },
    hand: (P) => at(0, -2, coin(P, 4)),
    hands: (P) => at(0, 4, coins(P)),
  },
};

function trampoline(P: Paint): string {
  return (
    line(-24, -12, -28, 0, P.line, 3.2) + line(24, -12, 28, 0, P.line, 3.2) +
    line(-9, -11, -10, 0, P.line, 3.2) + line(9, -11, 10, 0, P.line, 3.2) +
    ellipse(0, -14, 31, 5.5, P.white, P.line, P.sw) + ellipse(0, -14.6, 24, 3.4, P.soft, P.line, 1.1)
  );
}

function pinsCard(P: Paint): string {
  return (
    rect(-12, -9, 24, 9, 1.6, P.white, P.line, 1.4) +
    at(-6.5, -4, clothespin(P, P.yellow, P.yellowLine)) +
    at(0, -4, clothespin(P, P.white, P.line)) +
    at(6.5, -4, clothespin(P, P.yellow, P.yellowLine))
  );
}

/** Bleistift/Löffel u. Ä. brauchen eine definierte Haltung je Pose. */
export function drawPencilInHand(P: Paint, h: Pt, rotDeg: number): string {
  return at(h.x, h.y, pencil(P), 1, rotDeg);
}

/** Großer Schaumstoffwürfel zum Schieben. */
export const PUSH_CUBE = { w: 38, h: 38 } as const;
export function drawPushCube(P: Paint): string {
  return cube(P, 29, P.yellow, P.yellowLight, "#F7CC5E", P.yellowLine);
}

export function drawSpoonInHand(P: Paint, h: Pt): string {
  return at(h.x - 2, h.y, spoon(P));
}

export function drawBubblesNear(P: Paint, p: Pt): string {
  return at(p.x, p.y, bubbles(P));
}


// ------------------------------------------------------------------ neue Materialien (v2/v3)

function teddy(P: Paint): string {
  const fl = P.yellowLight;
  const st = P.yellowLine;
  return (
    circle(-5, -9.6, 2.6, fl, st, 1.2) + circle(5, -9.6, 2.6, fl, st, 1.2) +
    ellipse(0, 4.5, 6.5, 7, fl, st, 1.4) +
    ellipse(-6.4, 3, 2.4, 3.8, fl, st, 1.1, ` transform="rotate(28 -6.4 3)"`) +
    ellipse(6.4, 3, 2.4, 3.8, fl, st, 1.1, ` transform="rotate(-28 6.4 3)"`) +
    circle(-3.2, 11.2, 2.7, fl, st, 1.1) + circle(3.2, 11.2, 2.7, fl, st, 1.1) +
    circle(0, -5, 6.2, fl, st, 1.4) + ellipse(0, -3, 2.5, 1.9, P.white, st, 0.9) +
    circle(-2.3, -6.3, 0.85, P.detail) + circle(2.3, -6.3, 0.85, P.detail) + circle(0, -3.5, 0.7, P.detail)
  );
}

function hourglass(P: Paint): string {
  return (
    path("M-5 -3L5 -3L0.9 -9.5L5 -16L-5 -16L-0.9 -9.5Z", P.glass, P.line, 1.2) +
    path("M-3.5 -3.2L3.5 -3.2L0 -7.2Z", P.yellow, P.yellowLine, 0.8) +
    path("M-2.6 -14.2L2.6 -14.2L0 -11.4Z", P.yellow, P.yellowLine, 0.8) +
    rect(-7, -3, 14, 3, 1.2, P.white, P.line, 1.3) + rect(-7, -19, 14, 3, 1.2, P.white, P.line, 1.3)
  );
}

/** Tafel auf Staffelei, Ursprung unten Mitte. Schreibfläche: BOARD. */
export const BOARD = { x0: -25, x1: 25, y0: -98, y1: -58 } as const;
function easel(P: Paint): string {
  return (
    line(-20, -58, -27, 0, P.line, 3.4) + line(20, -58, 27, 0, P.line, 3.4) +
    rect(-29, -102, 58, 48, 3, P.white, P.line, P.sw) +
    rect(-25.5, -98.5, 51, 41, 1.5, P.softer, P.line, 1) +
    rect(-24, -54.5, 48, 3, 1.5, P.soft, P.line, 1.1)
  );
}

/** Spuren auf der Tafel / an der Wand rund um p. */
export function boardMarks(P: Paint, p: Pt): string {
  return (
    path(`M${f(p.x - 2)} ${f(p.y + 1)}Q${f(p.x + 2)} ${f(p.y - 8)} ${f(p.x + 6)} ${f(p.y)}T${f(p.x + 14)} ${f(p.y)}`, "none", P.mark, 1.8) +
    circle(p.x + 12, p.y - 12, 4.5, "none", P.mark, 1.6)
  );
}

function arrow(P: Paint, a = 0): string {
  return `<path d="M-3.4 0L3.2 0M0.6 -2.7L3.4 0L0.6 2.7" fill="none" stroke="${P.detail}" stroke-width="1.5"${a ? ` transform="rotate(${a})"` : ""}/>`;
}

function arrowCards(P: Paint): string {
  const one = (a: number) => rect(-6, -16, 12, 16, 2, P.white, P.line, 1.4) + at(0, -8, arrow(P, a));
  return at(0, 0, one(-90), 1, -16) + at(0, 0, one(180), 1, 16) + at(0, 0, one(0));
}

function wedge(P: Paint, x1: number, x2: number, h: number): string {
  return path(`M${f(x1)} 0L${f(x2)} 0L${f(x2)} ${f(-h + 1.5)}Q${f(x2)} ${f(-h - 0.5)} ${f(x2 - 2)} ${f(-h)}L${f(x1 + 1)} -2.5Q${f(x1 - 1)} -1.8 ${f(x1)} 0Z`, P.soft, P.line, P.sw);
}

function softMat(P: Paint, x1: number, x2: number): string {
  return (
    rect(x1, -22, x2 - x1, 22, 7, P.soft, P.line, P.sw) +
    line(x1 + 7, -16.5, x2 - 7, -16.5, P.line, 1.2, ` stroke-dasharray="3 3"`) +
    rect(x1 + 10, -10, 10, 3, 1.5, P.white, P.line, 1) + rect(x2 - 20, -10, 10, 3, 1.5, P.white, P.line, 1)
  );
}

function swing(P: Paint, x1: number, x2: number, h: number): string {
  const top = -150;
  if (x2 - x1 > 50) {
    const m = (x1 + x2) / 2;
    return (
      line(x1, -h - 4, m - 22, top, P.detail, 1.6) + line(x2, -h - 4, m + 22, top, P.detail, 1.6) +
      path(`M${f(x1)} ${f(-h - 4)}Q${f(m)} ${f(-h + 10)} ${f(x2)} ${f(-h - 4)}Q${f(m)} ${f(-h + 4)} ${f(x1)} ${f(-h - 4)}Z`, P.soft, P.line, P.sw)
    );
  }
  return (
    line(x1 + 3, -h, x1 + 9, top, P.detail, 1.6) + line(x2 - 3, -h, x2 - 9, top, P.detail, 1.6) +
    rect(x1, -h, x2 - x1, 5, 2.5, P.white, P.line, P.sw)
  );
}

function wobble(P: Paint, x1: number, x2: number): string {
  const c = (x1 + x2) / 2;
  return (
    path(`M${f(c - 11)} -7.5Q${f(c - 11)} 0 ${f(c)} 0Q${f(c + 11)} 0 ${f(c + 11)} -7.5Z`, P.yellow, P.yellowLine, 1.4) +
    rect(x1, -12, x2 - x1, 4.5, 2, P.white, P.line, P.sw)
  );
}

function pedaloC(P: Paint, c: number): string {
  return (
    line(c - 14, -5, c + 14, -5, P.detail, 2) +
    circle(c - 14, -5, 5, P.soft, P.line, P.sw) + circle(c + 14, -5, 5, P.soft, P.line, P.sw) +
    circle(c - 14, -5, 1.2, P.detail) + circle(c + 14, -5, 1.2, P.detail) +
    rect(c - 21, -13, 15, 3.6, 1.6, P.yellow, P.yellowLine, 1.1) + rect(c + 6, -13, 15, 3.6, 1.6, P.yellow, P.yellowLine, 1.1)
  );
}

function agility(P: Paint, x1: number, x2: number): string {
  let s = line(x1 + 5, -4, x2 + 5, -4, P.yellowLine, 1.8) + line(x1, 1, x2, 1, P.yellowLine, 1.8);
  for (let x = x1; x <= x2 + 0.1; x += 14) s += line(x, 1, x + 5, -4, P.yellow, 2.4);
  return s;
}

function medBall(P: Paint): string {
  return (
    circle(0, 0, 10, P.soft, P.detail, P.sw) +
    path("M-9.6 -2.5Q0 3.5 9.6 -2.5", "none", P.detail, 1.2) +
    path("M-1.5 -9.9Q4 0 -1.5 9.9", "none", P.detail, 1.2) +
    path("M-6 -4.8Q-5 -7.2 -2.2 -7.8", "none", "#FFFFFF", 2)
  );
}

function knife(P: Paint): string {
  return path("M-9 -1.2L1 -1.2L10 -0.6Q11.2 0.4 9.2 1.2L-9 1.2Z", P.white, P.detail, 1.1);
}

export function forkArt(P: Paint): string {
  return line(-9, 0, 4, 0, P.detail, 2) + path("M4 -2.4L11 -2.4M4 -0.8L11 -0.8M4 0.8L11 0.8M4 2.4L11 2.4", "none", P.detail, 0.9) + line(4, -2.4, 4, 2.4, P.detail, 1.4);
}

export function knifeArt(P: Paint): string {
  return knife(P);
}

export function plateArt(P: Paint): string {
  return ellipse(0, -2.6, 13, 3.3, P.white, P.line, 1.5) + ellipse(0, -2.9, 8, 1.8, P.softer, P.line, 1) + ellipse(1, -3.3, 3, 1, P.yellowLight, P.yellowLine, 0.8);
}

function plateSet(P: Paint): string {
  return plateArt(P) + at(-19, -1.4, forkArt(P), 0.7) + at(19, -1.4, knife(P), 0.7);
}

function jar(P: Paint, lid: boolean): string {
  return (
    rect(-6, -14, 12, 14, 3, P.glass, P.line, 1.4) +
    circle(-2, -4, 1.6, P.yellow, P.yellowLine, 0.7) + circle(2, -6.5, 1.6, P.yellow, P.yellowLine, 0.7) + circle(-1, -9, 1.6, P.white, P.line, 0.7) +
    (lid ? rect(-6.8, -18, 13.6, 4.5, 1.6, P.yellow, P.yellowLine, 1.2) : "")
  );
}

function jars(P: Paint): string {
  return at(-7, 0, jar(P, true)) + at(7, 0, jar(P, false)) + at(17, -1, rect(-4, -2.2, 8, 3.4, 1.4, P.yellow, P.yellowLine, 1));
}

function ruler(P: Paint): string {
  let s = rect(-15, -2, 30, 4, 0.8, P.yellowLight, P.yellowLine, 1.1);
  for (let x = -12; x <= 12; x += 3) s += line(x, -2, x, x % 6 === 0 ? 0.2 : -0.8, P.yellowLine, 0.7);
  return s;
}

function glue(P: Paint): string {
  return rect(-3, -13, 6, 11, 1.4, P.white, P.line, 1.2) + rect(-3.4, -17.5, 6.8, 5, 1.6, P.yellow, P.yellowLine, 1.1) + rect(-3.4, -2.5, 6.8, 2.5, 1, P.soft, P.line, 1);
}

function tub(P: Paint): string {
  let s = path("M-20 -13L20 -13L17 0L-17 0Z", P.white, P.line, P.sw) + ellipse(0, -13, 19, 3, P.yellowLight, P.yellowLine, 1);
  const grains: ReadonlyArray<readonly [number, number]> = [[-12, -13], [-6, -14], [-1, -12.4], [5, -13.8], [11, -12.8], [-8, -12], [8, -14.3], [14, -13.3]];
  for (const [x, y] of grains) s += circle(x, y, 0.8, P.yellowLine);
  return s;
}

function gripPencil(P: Paint): string {
  return pencil(P) + path("M-1 -3.2Q2 -3.6 4.6 -2.6L4.6 2.6Q2 3.6 -1 3.2Z", P.mark, P.mono ? P.detail : P.line, 1);
}

function coin(P: Paint, r: number): string {
  return circle(0, 0, r, P.yellow, P.yellowLine, 1.1) + circle(0, 0, r * 0.62, "none", P.yellowLine, 0.8);
}

function coins(P: Paint): string {
  let s = "";
  for (let i = 0; i < 3; i++) s += ellipse(-5, -2 - i * 2.4, 5.5, 2, P.yellow, P.yellowLine, 1);
  return s + at(6, -5.5, coin(P, 5));
}

/** Bleistift mit Griffhilfe in der Hand. */
export function drawGripPencilInHand(P: Paint, h: Pt, rotDeg: number): string {
  return at(h.x, h.y, gripPencil(P), 1, rotDeg);
}

/** Augenbinde um den Kopf. */
export function drawBlindfold(P: Paint, head: Pt, roll: number, yaw: number, R: number): string {
  const s = yaw > 0.15 ? -1 : yaw < -0.15 ? 1 : 0;
  let d = path(`M${f(-R * 1.01)} -3.4Q0 -5 ${f(R * 1.01)} -3.4L${f(R * 1.01)} 2.4Q0 4 ${f(-R * 1.01)} 2.4Z`, P.soft, P.line, 1.2);
  if (s) d += path(`M${f(s * R)} -0.5L${f(s * (R + 6))} 5M${f(s * R)} -0.5L${f(s * (R + 7))} 0.5`, "none", P.line, 2.2);
  return `<g transform="translate(${f(head.x)} ${f(head.y)}) rotate(${f(roll)})">${d}</g>`;
}

/** Gegenstände an der Sprossenwand / Tafel; Ursprung = Befestigungspunkt oben. */
export function wallArt(P: Paint, id: PropId): string {
  switch (id) {
    case "waescheklammern":
      return at(-8, 11, clothespin(P, P.yellow, P.yellowLine)) + at(0, 11, clothespin(P, P.white, P.line)) + at(8, 11, clothespin(P, P.yellow, P.yellowLine));
    case "bildkarten":
      return rect(-7, 0, 14, 18, 2, P.white, P.line, 1.4) + circle(0, 9, 3, P.yellow, P.yellowLine, 1);
    case "pfeilkarten":
      return rect(-7, 0, 14, 18, 2, P.white, P.line, 1.4) + at(0, 9, arrow(P, -90));
    case "papier":
      return rect(-11, 0, 22, 27, 1.5, P.white, P.line, 1.4) + rect(-4, -2, 8, 4, 1, P.yellowLight, P.yellowLine, 0.8) + path("M-6 16Q-2 8 2 15T8 12", "none", P.mark, 1.5);
    case "tuecher":
      return scarf(P);
    default: {
      const a = ART[id].floor;
      return at(0, a.h * 0.75, a.draw(P, false), 0.75);
    }
  }
}

/** Kleidungsstück wird angezogen (Frontansicht): unter den Armen / über dem nahen Arm. */
export function drawJacket(P: Paint, sh: Pt, shF: Pt, pelvis: Pt, armN: readonly Pt[]): { under: string; over: string } {
  const w = 3;
  const body =
    path(
      `M${f(shF.x - w)} ${f(shF.y - 2)}L${f(sh.x + w)} ${f(sh.y - 2)}L${f(pelvis.x + 12)} ${f(pelvis.y + 9)}L${f(pelvis.x - 12)} ${f(pelvis.y + 9)}Z`,
      P.white, P.line, 1.5,
    ) +
    line(pelvis.x + 1.5, sh.y + 2, pelvis.x + 1.5, pelvis.y + 9, P.line, 1.2) +
    circle(pelvis.x + 4.5, sh.y + 9, 1.4, P.yellow, P.yellowLine, 0.8) + circle(pelvis.x + 4.5, sh.y + 17, 1.4, P.yellow, P.yellowLine, 0.8) + circle(pelvis.x + 4.5, sh.y + 25, 1.4, P.yellow, P.yellowLine, 0.8);
  const dangle = [{ x: shF.x - 2, y: shF.y }, { x: shF.x - 11, y: shF.y + 11 }, { x: shF.x - 15, y: shF.y + 24 }];
  const sleeveF = poly(dangle, P.line, 12) + poly(dangle, P.white, 9.5);
  const e = armN[1];
  const h = armN[2];
  const cuff = { x: e.x + (h.x - e.x) * 0.72, y: e.y + (h.y - e.y) * 0.72 };
  const sl = [armN[0], e, cuff];
  return { under: sleeveF + body, over: poly(sl, P.line, 12) + poly(sl, P.white, 9.5) };
}

/** Stoff (Decke, Tuch, Zeitung) vom Boden zu den Händen. */
export function drawCloth(P: Paint, x0: number, len: number, hands: Pt, ground: number): string {
  return (
    path(`M${f(x0)} ${f(ground)}L${f(x0 + len)} ${f(ground)}L${f(x0 + len + 3)} ${f(ground - 4)}L${f(x0 + 3)} ${f(ground - 4)}Z`, P.soft, P.line, P.sw) +
    path(`M${f(x0 + 3)} ${f(ground - 4)}Q${f(x0 - 4)} ${f(ground - 10)} ${f(hands.x + 2)} ${f(hands.y - 3)}L${f(hands.x + 3)} ${f(hands.y + 4)}Q${f(x0 + 2)} ${f(ground - 3)} ${f(x0)} ${f(ground)}Z`, P.soft, P.line, 1.4)
  );
}
