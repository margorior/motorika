import type { ReactElement } from "react";
import { Motif } from "@/components/motif";
import type { MotifKey } from "@/lib/motifs";
import type { Difficulty } from "../types";
import { type EngineProps, type Palette, Lineatur, ageScale, r, strokeFor, traceDash } from "./common";

// Muster fortsetzen: Symbolfolgen (AB, AAB, ABC …). Die ersten Elemente sind
// gezeichnet, danach leere gestrichelte Kästchen. Mit Schreiblinien zusätzlich
// graphomotorische Reihen (o | u n / ~ x) auf Lineatur.

const PATTERNS: Record<Difficulty, string[]> = {
  1: ["AB", "AB", "AAB", "ABB", "AB"],
  2: ["ABC", "AAB", "ABB", "AABB", "ABC", "ABAC"],
  3: ["ABCD", "ABAC", "AABC", "ABCC", "ABBC", "AABB", "ABCB"],
};
const GLYPH_PATTERNS: Record<Difficulty, string[]> = {
  1: ["o|", "un", "o/"],
  2: ["o/", "u|n", "~o", "x|"],
  3: ["o|o/", "nu~", "x|o", "u/n|"],
};

const SHAPES = ["circle", "square", "triangle", "star", "heart", "moon", "diamond", "cross"] as const;
type ShapeKind = (typeof SHAPES)[number];
type Sym = { kind: "shape"; shape: ShapeKind } | { kind: "motif"; motif: MotifKey };
const EXTRA_MOTIFS: MotifKey[] = ["sun", "apple", "leaf", "fish", "flower", "ball", "cloud", "car", "bird"];

function shapePath(kind: ShapeKind, cx: number, cy: number, s: number): string {
  const p = (x: number, y: number) => `${r(cx + x * s)} ${r(cy + y * s)}`;
  switch (kind) {
    case "square":
      return `M${p(-0.38, -0.38)}L${p(0.38, -0.38)}L${p(0.38, 0.38)}L${p(-0.38, 0.38)}Z`;
    case "triangle":
      return `M${p(0, -0.44)}L${p(0.45, 0.38)}L${p(-0.45, 0.38)}Z`;
    case "diamond":
      return `M${p(0, -0.46)}L${p(0.38, 0)}L${p(0, 0.46)}L${p(-0.38, 0)}Z`;
    case "cross":
      return `M${p(-0.13, -0.42)}L${p(0.13, -0.42)}L${p(0.13, -0.13)}L${p(0.42, -0.13)}L${p(0.42, 0.13)}L${p(0.13, 0.13)}L${p(0.13, 0.42)}L${p(-0.13, 0.42)}L${p(-0.13, 0.13)}L${p(-0.42, 0.13)}L${p(-0.42, -0.13)}L${p(-0.13, -0.13)}Z`;
    case "star": {
      let d = "";
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rad = i % 2 === 0 ? 0.48 : 0.2;
        d += `${i === 0 ? "M" : "L"}${p(rad * Math.cos(a), rad * Math.sin(a) + 0.04)}`;
      }
      return `${d}Z`;
    }
    case "heart":
      return `M${p(0, 0.42)}C${p(-0.58, 0.04)} ${p(-0.46, -0.52)} ${p(0, -0.2)}C${p(0.46, -0.52)} ${p(0.58, 0.04)} ${p(0, 0.42)}Z`;
    case "moon": {
      const R = r(0.45 * s);
      const R2 = r(0.36 * s);
      return `M${p(0.12, -0.43)}A${R} ${R} 0 1 0 ${p(0.12, 0.43)}A${R2} ${R2} 0 1 1 ${p(0.12, -0.43)}Z`;
    }
    default: {
      const R = r(0.42 * s);
      return `M${p(0.42, 0)}A${R} ${R} 0 1 0 ${p(-0.42, 0)}A${R} ${R} 0 1 0 ${p(0.42, 0)}Z`;
    }
  }
}

function fillFor(idx: number, palette: Palette): { fill: string; stroke: string } {
  if (!palette.color) return { fill: "none", stroke: palette.ink };
  const fills = [palette.accent, palette.soft, "#FFFFFF", palette.softAccent];
  const strokes = [palette.ink, palette.primary, palette.ink, palette.primary];
  return { fill: fills[idx % 4], stroke: strokes[idx % 4] };
}

function SymbolMark({
  sym,
  idx,
  cx,
  cy,
  s,
  palette,
  sw,
}: {
  sym: Sym;
  idx: number;
  cx: number;
  cy: number;
  s: number;
  palette: Palette;
  sw: number;
}) {
  const { fill, stroke } = fillFor(idx, palette);
  if (sym.kind === "motif") {
    return (
      <Motif
        name={sym.motif}
        x={cx - s * 0.45}
        y={cy - s * 0.45}
        size={s * 0.9}
        color={stroke}
        fill={fill === "#FFFFFF" ? "none" : fill}
        strokeWidth={1.6}
      />
    );
  }
  return (
    <path d={shapePath(sym.shape, cx, cy, s)} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
  );
}

/** Graphomotorische Zeichen in der Mittelzone (hm = Höhe Mittelband). */
function glyph(ch: string, x: number, base: number, hm: number): { d: string; w: number } {
  const g = hm * 0.9;
  const P = (px: number, py: number) => `${r(px)} ${r(py)}`;
  switch (ch) {
    case "o": {
      const rad = hm / 2;
      const cx = x + rad;
      const cy = base - rad;
      return {
        d: `M${P(cx + rad, cy)}A${r(rad)} ${r(rad)} 0 1 0 ${P(cx - rad, cy)}A${r(rad)} ${r(rad)} 0 1 0 ${P(cx + rad, cy)}`,
        w: hm,
      };
    }
    case "|":
      return { d: `M${P(x + g * 0.25, base)}L${P(x + g * 0.25, base - hm)}`, w: g * 0.5 };
    case "/":
      return { d: `M${P(x, base)}L${P(x + g * 0.8, base - hm)}`, w: g * 0.8 };
    case "u":
      return {
        d: `M${P(x, base - hm)}C${P(x, base + hm * 0.2)} ${P(x + g, base + hm * 0.2)} ${P(x + g, base - hm)}`,
        w: g,
      };
    case "n":
      return {
        d: `M${P(x, base)}C${P(x, base - hm * 1.2)} ${P(x + g, base - hm * 1.2)} ${P(x + g, base)}`,
        w: g,
      };
    case "~":
      return {
        d: `M${P(x, base - hm / 2)}C${P(x + g * 0.35, base - hm * 1.15)} ${P(x + g * 0.65, base + hm * 0.15)} ${P(x + g, base - hm / 2)}`,
        w: g,
      };
    case "x":
      return {
        d: `M${P(x, base)}L${P(x + g * 0.8, base - hm)}M${P(x, base - hm)}L${P(x + g * 0.8, base)}`,
        w: g * 0.8,
      };
    default:
      return { d: "", w: g };
  }
}

export function musterEngine({ area, options, rng, palette, motif }: EngineProps): ReactElement {
  const d = options.difficulty;
  const baseRows = d === 1 ? 5 : d === 2 ? 6 : 7;
  const graphRows = options.writingLines ? (d === 3 ? 3 : 2) : 0;
  const sw = Math.max(0.45, strokeFor(options.age, d) * 0.8);

  // Höhen: Symbolreihe = c, Glyphenreihe (Lineatur) = 1.25c, Mindestabstand 0.55c.
  // So viele Symbolreihen wie auf die Seite passen (Reihen werden verteilt).
  const cBase = (d === 1 ? 18 : d === 2 ? 15 : 12) * ageScale(options.age);
  const gapMin = cBase * 0.55;
  const fit = Math.floor((area.h - graphRows * (cBase * 1.25 + gapMin) + gapMin) / (cBase + gapMin));
  const shapeRows = Math.min(baseRows - graphRows + 4, Math.max(baseRows - graphRows, fit));
  const totalRows = shapeRows + graphRows;
  const shuffled = rng.shuffle(PATTERNS[d]);
  const patterns = Array.from({ length: shapeRows }, (_, i) => shuffled[i % shuffled.length]);
  const glyphPatterns = rng.shuffle(GLYPH_PATTERNS[d]).slice(0, graphRows);
  // Genug Kästchen: gezeigte Elemente + mindestens eine Periode + 1 frei
  const maxPat = Math.max(...patterns.map((p) => p.length));
  const needCells = (d === 3 ? maxPat + 2 : maxPat * 2) + maxPat + 1;
  const units = shapeRows + graphRows * 1.25 + (totalRows - 1) * 0.55;
  const c = Math.min(cBase, area.h / units, area.w / (needCells * 1.28 - 0.28));
  const used = (shapeRows + graphRows * 1.25) * c;
  const gap = totalRows > 1 ? Math.min(c * 1.4, (area.h - used) / (totalRows - 1)) : 0;
  const cellGap = c * 0.28;
  const perRow = Math.max(4, Math.floor((area.w + cellGap) / (c + cellGap)));
  const rowW = perRow * c + (perRow - 1) * cellGap;
  const startX = area.x + (area.w - rowW) / 2;
  const others = EXTRA_MOTIFS.filter((m) => m !== motif);
  const elements: ReactElement[] = [];
  let y = area.y;

  patterns.forEach((pat, row) => {
    const letters = Array.from(new Set(pat.split("")));
    const useMotifs = row % 3 === 1;
    const symbols: Sym[] = useMotifs
      ? [motif, ...rng.shuffle(others)].slice(0, letters.length).map((m) => ({ kind: "motif" as const, motif: m }))
      : rng.shuffle(SHAPES).slice(0, letters.length).map((s) => ({ kind: "shape" as const, shape: s }));
    const shown = d === 3 ? pat.length + 2 : pat.length * 2;
    const cy = y + c / 2;
    for (let i = 0; i < perRow; i++) {
      const cx = startX + i * (c + cellGap) + c / 2;
      if (i < shown) {
        const li = letters.indexOf(pat[i % pat.length]);
        elements.push(
          <SymbolMark key={`s${row}-${i}`} sym={symbols[li]} idx={li} cx={cx} cy={cy} s={c} palette={palette} sw={sw} />,
        );
      } else {
        elements.push(
          <rect
            key={`s${row}-${i}`}
            x={r(cx - c / 2)}
            y={r(cy - c / 2)}
            width={r(c)}
            height={r(c)}
            rx={r(c * 0.18)}
            fill="none"
            stroke={palette.trace}
            strokeWidth={0.45}
            strokeDasharray="1.2 1.4"
          />,
        );
      }
    }
    y += c + gap;
  });

  glyphPatterns.forEach((pat, row) => {
    const H = c * 1.25;
    const hm = H * 0.4;
    const base = y + H * 0.7;
    elements.push(<Lineatur key={`l${row}`} x={area.x} y={y} w={area.w} h={H} palette={palette} />);
    let x = area.x + 5;
    const spacing = hm * 0.6;
    const solid = pat.length * 2;
    const glyphSw = strokeFor(options.age, d);
    for (let i = 0; i < solid + pat.length; i++) {
      const gph = glyph(pat[i % pat.length], x, base, hm);
      if (x + gph.w > area.x + area.w - 3) break;
      const isSolid = i < solid;
      elements.push(
        <path
          key={`g${row}-${i}`}
          d={gph.d}
          fill="none"
          stroke={isSolid ? palette.mark : palette.trace}
          strokeWidth={glyphSw}
          strokeDasharray={isSolid ? undefined : traceDash(glyphSw)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />,
      );
      x += gph.w + spacing;
    }
    y += H + gap;
  });

  return <g>{elements}</g>;
}
