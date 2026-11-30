import type { ReactElement } from "react";
import { Scissors } from "lucide-react";
import { Motif } from "@/components/motif";
import type { Difficulty } from "../types";
import { type EngineProps, type Pt, TAU, pathD } from "./common";

// Schneideübungen: kräftige gestrichelte Schnittlinien von der Schere bis zum
// Motiv. Stufe 3 zusätzlich eine große Spirale.

type Kind = "straight" | "wave" | "arcade" | "zigzag" | "steps" | "curve";

const ROWS: Record<Difficulty, Kind[]> = {
  1: ["straight", "straight", "wave", "arcade"],
  2: ["wave", "zigzag", "arcade", "steps", "curve"],
  3: ["zigzag", "steps", "wave"],
};

function cutPath(kind: Kind, xa: number, xb: number, cy: number, A: number, d: Difficulty): Pt[] {
  const W = xb - xa;
  const curve = (fn: (u: number) => number, steps: number): Pt[] =>
    Array.from({ length: steps + 1 }, (_, i): Pt => [xa + (W * i) / steps, fn(i / steps)]);
  switch (kind) {
    case "wave": {
      const k = d === 1 ? 2 : 3;
      return curve((u) => cy - A * Math.sin(TAU * k * u), 30 * k);
    }
    case "arcade": {
      const k = d === 1 ? 3 : 4;
      return curve((u) => cy + A - 2 * A * Math.abs(Math.sin(Math.PI * k * u)), 24 * k);
    }
    case "curve":
      return curve((u) => cy - A * Math.sin(TAU * u), 80);
    case "zigzag": {
      const k = d === 3 ? 7 : 4;
      return Array.from({ length: 2 * k + 1 }, (_, i): Pt => [
        xa + (W * i) / (2 * k),
        i === 0 || i === 2 * k ? cy : i % 2 ? cy - A : cy + A,
      ]);
    }
    case "steps": {
      const k = d === 3 ? 5 : 3;
      const sw = W / k;
      const out: Pt[] = [[xa, cy + A]];
      for (let j = 0; j < k; j++) {
        const x = xa + j * sw;
        out.push([x, cy - A], [x + sw / 2, cy - A], [x + sw / 2, cy + A], [x + sw, cy + A]);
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

export function schneidenEngine({ area, options, palette, motif }: EngineProps): ReactElement {
  const d = options.difficulty;
  const kinds = ROWS[d];
  const rowsH = d === 3 ? area.h * 0.48 : area.h;
  const rowH = rowsH / kinds.length;
  const ss = Math.min(10, rowH * 0.6);
  const ms = Math.min(13, rowH * 0.7);
  const A = Math.min(rowH * 0.26, 12);
  const sw = d === 1 ? 1.0 : 0.8;
  const dash = d === 1 ? "4 2.5" : "3.2 2";
  const ink = palette.ink;
  const motifStroke = palette.color ? palette.primary : palette.ink;
  const scissorsColor = palette.color ? palette.primary : palette.ink;

  let spiral: ReactElement | null = null;
  if (d === 3) {
    const top = area.y + rowsH + 6;
    const hb = area.y + area.h - top;
    const cx = area.x + area.w / 2;
    const cy = top + hb / 2;
    const R = Math.min(hb / 2 - 2, area.w / 2 - 16);
    const r0 = 9;
    const turns = 2.5;
    const steps = Math.round(turns * 48);
    const pts: Pt[] = [];
    for (let i = 0; i <= steps; i++) {
      const th = (TAU * turns * i) / steps;
      const rr = R - ((R - r0) * i) / steps;
      pts.push([cx + rr * Math.cos(th + Math.PI), cy + rr * Math.sin(th + Math.PI)]);
    }
    spiral = (
      <g>
        <path d={pathD(pts)} fill="none" stroke={ink} strokeWidth={sw} strokeDasharray={dash} />
        <Scissors
          x={pts[0][0] - 11}
          y={pts[0][1] - 9}
          width={10}
          height={10}
          color={scissorsColor}
          strokeWidth={1.6}
        />
        <Motif
          name={motif}
          x={cx - 6.5}
          y={cy - 6.5}
          size={13}
          color={motifStroke}
          fill={palette.color ? palette.softAccent : "none"}
          strokeWidth={1.5}
        />
      </g>
    );
  }

  return (
    <g>
      {kinds.map((kind, i) => {
        const cy = area.y + rowH * (i + 0.5);
        const xa = area.x + ss + 3;
        const xb = area.x + area.w - ms - 3;
        const pts = cutPath(kind, xa, xb, cy, A, d);
        return (
          <g key={`${kind}-${i}`}>
            <Scissors
              x={area.x}
              y={cy - ss / 2}
              width={ss}
              height={ss}
              color={scissorsColor}
              strokeWidth={1.6}
            />
            <path d={pathD(pts)} fill="none" stroke={ink} strokeWidth={sw} strokeDasharray={dash} />
            <Motif
              name={motif}
              x={area.x + area.w - ms}
              y={cy - ms / 2}
              size={ms}
              color={motifStroke}
              fill={palette.color ? palette.softAccent : "none"}
              strokeWidth={1.5}
            />
          </g>
        );
      })}
      {spiral}
    </g>
  );
}
