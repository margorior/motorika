import type { ReactNode } from "react";
import { Scissors as ScissorsIcon } from "lucide-react";
import { Motif } from "@/components/motif";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";
import { illustrationDataUrl, toSpec } from "@/lib/illustration";
import { fontFamilyFor, r } from "@/lib/material/text";
import type { IlluSpec, MaterialOptions } from "@/lib/material/types";
import type { MotifKey } from "@/lib/motifs";

// Gemeinsame Bausteine der Material-Drucklayouts (SVG, Einheiten: mm).

export const A4 = { w: 210, h: 297 } as const;
export const MARGIN = 10;

export type Palette = {
  ink: string;
  muted: string;
  primary: string;
  onPrimary: string;
  accent: string;
  onAccent: string;
  softPrimary: string;
  softAccent: string;
  line: string;
  fold: string;
  cut: string;
  paper: string;
  footer: string;
};

export function palette(color: boolean): Palette {
  return color
    ? {
        // Design „Soft“: Koralle als Akzent, weiche Koralle-Flächen
        ink: "#1C2033",
        muted: "#4B5263",
        primary: "#E8574D",
        onPrimary: "#FFFFFF",
        accent: "#F5B83D",
        onAccent: "#1C2033",
        softPrimary: "#FCEBEA",
        softAccent: "#FDF1D6",
        line: "#A3A9B5",
        fold: "#C3C8D0",
        cut: "#4B5263",
        paper: "#FFFFFF",
        footer: "#8B91A0",
      }
    : {
        ink: "#000000",
        muted: "#4D4D4D",
        primary: "#000000",
        onPrimary: "#FFFFFF",
        accent: "#FFFFFF",
        onAccent: "#000000",
        softPrimary: "#F0F0F0",
        softAccent: "#F7F7F7",
        line: "#8C8C8C",
        fold: "#B3B3B3",
        cut: "#4D4D4D",
        paper: "#FFFFFF",
        footer: "#8C8C8C",
      };
}

/** Kontext für alle Layouts (inkl. Wörterbuch der gewählten Sprache). */
export type Ctx = {
  p: Palette;
  font: string;
  color: boolean;
  lang: Locale;
  t: Dictionary;
};

export function makeCtx(options: MaterialOptions, lang: Locale = "de"): Ctx {
  return {
    p: palette(options.color),
    font: fontFamilyFor(options.font),
    color: options.color,
    lang,
    t: getDictionary(lang),
  };
}

/** Eine A4-Seite (hoch oder quer) mit optionalem Titel und Fußzeile. */
export function Page({
  ctx,
  title,
  landscape = false,
  children,
  label,
}: {
  ctx: Ctx;
  title?: string;
  landscape?: boolean;
  children: ReactNode;
  label: string;
}) {
  const w = landscape ? A4.h : A4.w;
  const h = landscape ? A4.w : A4.h;
  return (
    <div className={landscape ? "a4-sheet landscape" : "a4-sheet"}>
      <svg
        viewBox={`0 0 ${w} ${h}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={label}
        preserveAspectRatio="xMidYMid meet"
      >
        <rect x={0} y={0} width={w} height={h} fill={ctx.p.paper} />
        {title ? (
          <text
            x={MARGIN + 2}
            y={19}
            fontSize={7.5}
            fontWeight={700}
            fill={ctx.p.ink}
            style={{ fontFamily: ctx.font }}
          >
            {title}
          </text>
        ) : null}
        {children}
        <text
          x={w / 2}
          y={h - 5.5}
          fontSize={3}
          textAnchor="middle"
          fill={ctx.p.footer}
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {ctx.t.print.footer}
        </text>
      </svg>
    </div>
  );
}

/**
 * Mehrzeiliger Text. Mit `centerY` wird der Block vertikal um diesen Wert
 * zentriert, sonst ist `y` die Grundlinie der ersten Zeile.
 */
export function TextLines({
  lines,
  x,
  y,
  centerY,
  fontSize,
  lineHeight = 1.25,
  anchor = "middle",
  fill,
  font,
  weight = 400,
}: {
  lines: string[];
  x: number;
  y?: number;
  centerY?: number;
  fontSize: number;
  lineHeight?: number;
  anchor?: "start" | "middle" | "end";
  fill: string;
  font: string;
  weight?: number;
}) {
  const lh = fontSize * lineHeight;
  const first =
    centerY !== undefined
      ? centerY - ((lines.length - 1) * lh) / 2 + fontSize * 0.35
      : (y ?? 0);
  return (
    <text
      x={r(x)}
      y={r(first)}
      fontSize={fontSize}
      fontWeight={weight}
      textAnchor={anchor}
      fill={fill}
      style={{ fontFamily: font }}
    >
      {lines.map((line, i) => (
        <tspan key={i} x={r(x)} dy={i === 0 ? 0 : r(lh)}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

/** Gestrichelte Schnittkante (Rechteck mit leicht gerundeten Ecken). */
export function CutRect({
  x,
  y,
  w,
  h,
  ctx,
  rx = 2.5,
  fill = "none",
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  ctx: Ctx;
  rx?: number;
  fill?: string;
}) {
  return (
    <rect
      x={r(x)}
      y={r(y)}
      width={r(w)}
      height={r(h)}
      rx={rx}
      fill={fill}
      stroke={ctx.p.cut}
      strokeWidth={0.4}
      strokeDasharray="2.2 1.4"
    />
  );
}

export const cutStroke = (ctx: Ctx) => ({
  stroke: ctx.p.cut,
  strokeWidth: 0.4,
  strokeDasharray: "2.2 1.4",
  fill: "none",
});

export const foldStroke = (ctx: Ctx) => ({
  stroke: ctx.p.fold,
  strokeWidth: 0.3,
  fill: "none",
});

/** Kleines Scheren-Symbol an einer Schnittkante. */
export function Scissors({ x, y, size = 6, ctx }: { x: number; y: number; size?: number; ctx: Ctx }) {
  return (
    <ScissorsIcon
      x={r(x)}
      y={r(y)}
      width={size}
      height={size}
      color={ctx.p.muted}
      strokeWidth={1.8}
      aria-hidden
    />
  );
}

/** Aufteilen einer Liste in Seiten. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out.length > 0 ? out : [[]];
}

/** Rasterzellen (links→rechts, oben→unten) in einem Bereich. */
export function gridCells(
  cols: number,
  rows: number,
  area: { x: number; y: number; w: number; h: number },
  gap: number,
) {
  const cw = (area.w - gap * (cols - 1)) / cols;
  const ch = (area.h - gap * (rows - 1)) / rows;
  const cells: Array<{ x: number; y: number; w: number; h: number }> = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      cells.push({ x: area.x + col * (cw + gap), y: area.y + row * (ch + gap), w: cw, h: ch });
    }
  }
  return cells;
}

/**
 * Bild eines Elements: Zeichnung der Übung (falls vorhanden), sonst Motiv.
 * (x, y, size) beschreiben das quadratische Feld des Motivs; die Zeichnung
 * (4:3) wird auf dessen Mitte zentriert und um `scale` vergrößert.
 */
export function Pic({
  motif,
  illu,
  x,
  y,
  size,
  color,
  strokeWidth = 1.5,
  ctx,
  scale = 1.7,
}: {
  motif: MotifKey;
  illu?: IlluSpec;
  x: number;
  y: number;
  size: number;
  color: string;
  strokeWidth?: number;
  ctx: Ctx;
  scale?: number;
}) {
  if (illu) {
    const w = size * scale;
    const h = w * 0.75;
    const cx = x + size / 2;
    const cy = y + size / 2;
    return (
      <image
        href={illustrationDataUrl(toSpec(illu), { mono: !ctx.color })}
        x={r(cx - w / 2)}
        y={r(cy - h / 2)}
        width={r(w)}
        height={r(h)}
        preserveAspectRatio="xMidYMid meet"
      />
    );
  }
  return <Motif name={motif} x={r(x)} y={r(y)} size={size} color={color} strokeWidth={strokeWidth} />;
}
