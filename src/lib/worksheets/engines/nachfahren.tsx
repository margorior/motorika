import type { ReactElement } from "react";
import { Motif } from "@/components/motif";
import type { MotifKey } from "@/lib/motifs";
import type { Difficulty } from "../types";
import {
  type EngineProps,
  type Pt,
  StartDot,
  TAU,
  offsetPolyline,
  pathD,
  strokeFor,
  traceDash,
} from "./common";

// Linien nachfahren: Wege von links (Themen-Motiv) nach rechts (Ziel-Motiv).
// Stufe 1–2: gestrichelte Linie, Stufe 3: Couloir (Doppellinie).

type Kind = "straight" | "curve" | "wave" | "wideWave" | "zigzag" | "steps" | "bumps" | "loops";

const KINDS: Record<Difficulty, Kind[]> = {
  1: ["straight", "curve", "wave", "zigzag"],
  2: ["wave", "zigzag", "steps", "bumps", "loops"],
  // Couloir: nur glatte Kurven oder echte Ecken (keine Spitzen wie bei "bumps")
  3: ["wave", "zigzag", "steps", "wideWave", "curve"],
};
const TARGETS: MotifKey[] = ["house", "star", "heart", "apple", "flower", "gift", "tent", "castle", "cake"];

function buildPath(kind: Kind, xa: number, xb: number, cy: number, A: number, d: Difficulty): Pt[] {
  const W = xb - xa;
  const curve = (fn: (u: number) => number, steps: number): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      out.push([xa + W * u, fn(u)]);
    }
    return out;
  };
  switch (kind) {
    case "straight":
      return [
        [xa, cy],
        [xb, cy],
      ];
    case "curve":
      return curve((u) => cy - A * Math.sin(TAU * u), 80);
    case "wave": {
      const k = d === 1 ? 2 : d === 2 ? 3 : 4;
      return curve((u) => cy - A * Math.sin(TAU * k * u), 30 * k);
    }
    case "wideWave":
      return curve((u) => cy - A * Math.sin(TAU * 2.5 * u), 75);
    case "bumps": {
      const k = d === 3 ? 5 : 4;
      return curve((u) => cy + A - 2 * A * Math.abs(Math.sin(Math.PI * k * u)), 24 * k);
    }
    case "zigzag": {
      const k = d === 1 ? 3 : 5;
      const out: Pt[] = [];
      for (let i = 0; i <= 2 * k; i++) {
        const y = i === 0 || i === 2 * k ? cy : i % 2 ? cy - A : cy + A;
        out.push([xa + (W * i) / (2 * k), y]);
      }
      return out;
    }
    case "steps": {
      const k = d === 3 ? 5 : 4;
      const sw = W / k;
      const out: Pt[] = [[xa, cy + A]];
      for (let j = 0; j < k; j++) {
        const x = xa + j * sw;
        out.push([x, cy - A], [x + sw / 2, cy - A], [x + sw / 2, cy + A], [x + sw, cy + A]);
      }
      return out;
    }
    case "loops": {
      const a = 2 * A;
      const dd = a / 2;
      const x0 = xa + dd * 0.6;
      const Wl = W - dd * 1.2;
      const n = Math.max(2, Math.round(Wl / (a * 0.75)));
      const s = Wl / n / TAU;
      const base = cy + A;
      const steps = 40 * n;
      const out: Pt[] = [];
      for (let i = 0; i <= steps; i++) {
        const th = Math.PI + (TAU * n * i) / steps;
        out.push([x0 + s * (th - Math.PI) - dd * Math.sin(th), base - dd * (1 + Math.cos(th))]);
      }
      return out;
    }
    default:
      return [
        [xa, cy],
        [xb, cy],
      ];
  }
}

export function nachfahrenEngine({ area, options, rng, palette, motif }: EngineProps): ReactElement {
  const d = options.difficulty;
  const kinds = d === 1 ? KINDS[1] : rng.shuffle(KINDS[d]);
  const n = kinds.length;
  const rowH = area.h / n;
  const m = Math.min(rowH * 0.6, 17);
  const corridor = d === 3;
  const cw = options.age <= 6 ? 6.5 : 5.5;
  const A = Math.max(2, Math.min(rowH * 0.3, m * 0.5) - (corridor ? cw / 2 : 0));
  const sw = strokeFor(options.age, d);
  const dash = traceDash(sw);
  const targets = TARGETS.filter((t) => t !== motif);
  const motifStroke = palette.color ? palette.primary : palette.ink;

  return (
    <g>
      {kinds.map((kind, i) => {
        const cy = area.y + rowH * (i + 0.5);
        const xa = area.x + m + 3;
        const xb = area.x + area.w - m - 3;
        const pts = buildPath(kind, xa, xb, cy, A, d);
        const target = rng.pick(targets);
        const dir: Pt = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]];
        return (
          <g key={`${kind}-${i}`}>
            <Motif
              name={motif}
              x={area.x}
              y={cy - m / 2}
              size={m}
              color={motifStroke}
              fill={palette.color ? palette.softAccent : "none"}
              strokeWidth={1.5}
            />
            <Motif
              name={target}
              x={area.x + area.w - m}
              y={cy - m / 2}
              size={m}
              color={motifStroke}
              fill={palette.color ? palette.soft : "none"}
              strokeWidth={1.5}
            />
            {corridor ? (
              <g fill="none" stroke={palette.mark} strokeWidth={0.5} strokeLinejoin="round" strokeLinecap="round">
                <path d={pathD(offsetPolyline(pts, cw / 2))} />
                <path d={pathD(offsetPolyline(pts, -cw / 2))} />
              </g>
            ) : (
              <path
                d={pathD(pts)}
                fill="none"
                stroke={palette.trace}
                strokeWidth={sw}
                strokeDasharray={dash}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
            <StartDot p={pts[0]} dir={dir} palette={palette} arrow={!corridor} />
          </g>
        );
      })}
    </g>
  );
}
