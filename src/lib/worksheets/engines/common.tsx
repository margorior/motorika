import type { ReactElement } from "react";
import type { MotifKey } from "@/lib/motifs";
import type { Rng } from "../rng";
import type { Difficulty, WorksheetFont, WorksheetOptions } from "../types";

// Gemeinsame Bausteine der Arbeitsblatt-Motoren. Alle Maße in mm (viewBox 210×297).

export type Pt = [number, number];
export type Area = { x: number; y: number; w: number; h: number };

export type Palette = {
  color: boolean;
  ink: string;
  primary: string;
  accent: string;
  /** helle Fläche (Sarcelle hell bzw. Hellgrau) */
  soft: string;
  /** helle Akzentfläche (Gelb hell bzw. Hellgrau) */
  softAccent: string;
  /** gestrichelte Nachspurlinien */
  trace: string;
  /** Hilfslinien (Lineatur, Raster) */
  guide: string;
  muted: string;
  /** Farbe für Beispiele und Markierungen */
  mark: string;
};

export type EngineProps = {
  area: Area;
  options: WorksheetOptions;
  rng: Rng;
  palette: Palette;
  /** CSS font-family für Zahlen/Beschriftungen */
  fontFamily: string;
  /** Themen-Motiv (passend zum gewählten Thema) */
  motif: MotifKey;
};

export type Engine = (props: EngineProps) => ReactElement;

export const TAU = Math.PI * 2;

/** Auf zwei Nachkommastellen runden (kompaktes SVG). */
export const r = (n: number): number => Math.round(n * 100) / 100;

export function pathD(points: readonly Pt[], closed = false): string {
  if (points.length === 0) return "";
  let d = `M${r(points[0][0])} ${r(points[0][1])}`;
  for (let i = 1; i < points.length; i++) d += `L${r(points[i][0])} ${r(points[i][1])}`;
  return closed ? `${d}Z` : d;
}

export function makePalette(color: boolean): Palette {
  return color
    ? {
        // Design „Soft“: Koralle für Beispiele/Markierungen, gelber Startpunkt wie im Entwurf
        color: true,
        ink: "#1C2033",
        primary: "#E8574D",
        accent: "#F5B83D",
        soft: "#FCEBEA",
        softAccent: "#FDF1D6",
        trace: "#A3A9B5",
        guide: "#C3C8D0",
        muted: "#4B5263",
        mark: "#E8574D",
      }
    : {
        color: false,
        ink: "#000000",
        primary: "#000000",
        accent: "#4D4D4D",
        soft: "#EDEDED",
        softAccent: "#F4F4F4",
        trace: "#7F7F7F",
        guide: "#ABABAB",
        muted: "#555555",
        mark: "#000000",
      };
}

export function fontFamilyFor(font: WorksheetFont): string {
  switch (font) {
    case "druck":
      return "var(--font-druck)";
    case "grundschrift":
      return "var(--font-grundschrift)";
    default:
      return "var(--font-andika)";
  }
}

/** Strichstärke für Nachspur-/Beispiellinien nach Alter und Schwierigkeit. */
export function strokeFor(age: number, difficulty: Difficulty): number {
  const base = age <= 4 ? 0.9 : age <= 6 ? 0.75 : 0.62;
  return Math.max(0.45, r(base - (difficulty - 1) * 0.05));
}

/** Strichmuster für Nachspurlinien (runde Enden → gut sichtbare Striche). */
export function traceDash(sw: number): string {
  return `${r(sw * 1.2)} ${r(sw * 2.4)}`;
}

/** Größenfaktor nach Alter (jüngere Kinder → größer). */
export function ageScale(age: number): number {
  if (age <= 4) return 1.15;
  if (age >= 8) return 0.88;
  if (age >= 7) return 0.94;
  return 1;
}

export function dist(a: Pt, b: Pt): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function norm(v: Pt): Pt {
  const l = Math.hypot(v[0], v[1]);
  return l < 1e-9 ? [0, 0] : [v[0] / l, v[1] / l];
}

/** Aufeinanderfolgende Doppelpunkte entfernen. */
export function dedupe(pts: readonly Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const last = out[out.length - 1];
    if (!last || dist(last, p) > 1e-6) out.push(p);
  }
  return out;
}

/** Parallele Linie im Abstand `d` (links positiv) mit Gehrung an Ecken. */
export function offsetPolyline(points: readonly Pt[], d: number): Pt[] {
  const pts = dedupe(points);
  const n = pts.length;
  const segN = (a: Pt, b: Pt): Pt => {
    const u = norm([b[0] - a[0], b[1] - a[1]]);
    return [u[1], -u[0]];
  };
  return pts.map((p, i) => {
    const n1 = i > 0 ? segN(pts[i - 1], p) : null;
    const n2 = i < n - 1 ? segN(p, pts[i + 1]) : null;
    let m: Pt = n1 ?? n2 ?? [0, 0];
    let len = d;
    if (n1 && n2) {
      const sum = norm([n1[0] + n2[0], n1[1] + n2[1]]);
      if (sum[0] !== 0 || sum[1] !== 0) {
        m = sum;
        const c = m[0] * n1[0] + m[1] * n1[1];
        len = d / Math.max(c, 0.45);
      }
    }
    return [p[0] + m[0] * len, p[1] + m[1] * len];
  });
}

export function centroid(pts: readonly Pt[]): Pt {
  let x = 0;
  let y = 0;
  for (const p of pts) {
    x += p[0];
    y += p[1];
  }
  return [x / pts.length, y / pts.length];
}

/** Vierlinien-Lineatur: Oberlinie, Mittellinie, Grundlinie (kräftiger), Unterlinie. */
export function Lineatur({
  x,
  y,
  w,
  h,
  palette,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  palette: Palette;
}) {
  const y1 = y + h * 0.3;
  const y2 = y + h * 0.7;
  const y3 = y + h;
  const x2 = r(x + w);
  return (
    <g>
      {palette.color ? (
        <rect x={r(x)} y={r(y1)} width={r(w)} height={r(y2 - y1)} fill={palette.soft} />
      ) : null}
      <path
        d={`M${r(x)} ${r(y)}H${x2}M${r(x)} ${r(y1)}H${x2}M${r(x)} ${r(y3)}H${x2}`}
        stroke={palette.guide}
        strokeWidth={0.4}
        fill="none"
      />
      <path
        d={`M${r(x)} ${r(y2)}H${x2}`}
        stroke={palette.color ? palette.primary : palette.ink}
        strokeWidth={0.55}
        fill="none"
      />
    </g>
  );
}

/** Startpunkt mit kleinem Richtungspfeil (Pfeil liegt seitlich, oben/links). */
export function StartDot({
  p,
  dir,
  palette,
  radius = 1.5,
  arrow = true,
}: {
  p: Pt;
  dir: Pt;
  palette: Palette;
  radius?: number;
  arrow?: boolean;
}) {
  const u = norm(dir);
  const uu: Pt = u[0] === 0 && u[1] === 0 ? [1, 0] : u;
  let n: Pt = [uu[1], -uu[0]];
  if (n[0] + n[1] > 0) n = [-n[0], -n[1]];
  const off = radius + 1.9;
  const s: Pt = [p[0] + n[0] * off - uu[0] * 0.8, p[1] + n[1] * off - uu[1] * 0.8];
  const e: Pt = [p[0] + n[0] * off + uu[0] * 4.2, p[1] + n[1] * off + uu[1] * 4.2];
  const h1: Pt = [e[0] - uu[0] * 1.5 + n[0] * 1.1, e[1] - uu[1] * 1.5 + n[1] * 1.1];
  const h2: Pt = [e[0] - uu[0] * 1.5 - n[0] * 1.1, e[1] - uu[1] * 1.5 - n[1] * 1.1];
  return (
    <g>
      {arrow ? (
        <path
          d={`${pathD([s, e])}${pathD([h1, e, h2])}`}
          stroke={palette.mark}
          strokeWidth={0.45}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}
      <circle
        cx={r(p[0])}
        cy={r(p[1])}
        r={radius}
        fill={palette.color ? palette.accent : palette.ink}
        stroke={palette.color ? palette.ink : "none"}
        strokeWidth={palette.color ? 0.35 : 0}
      />
    </g>
  );
}
