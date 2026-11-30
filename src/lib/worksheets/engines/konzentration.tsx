import type { ReactElement } from "react";
import type { Rng } from "../rng";
import type { Difficulty } from "../types";
import { type EngineProps, type Palette, ageScale, r } from "./common";

// Konzentrationsblatt: Reihen kleiner Zeichen (Kreis/Quadrat mit 1–4 Punkten).
// Das Zielzeichen steht im Kasten oben; alle gleichen Zeichen durchstreichen.

type Sym = { shape: "circle" | "square"; dots: number };
const same = (a: Sym, b: Sym) => a.shape === b.shape && a.dots === b.dots;

const DOTS: Record<number, Array<[number, number]>> = {
  1: [[0, 0]],
  2: [[-0.18, 0], [0.18, 0]],
  3: [[0, -0.17], [-0.17, 0.13], [0.17, 0.13]],
  4: [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]],
};

function SymbolGlyph({ sym, cx, cy, s, palette }: { sym: Sym; cx: number; cy: number; s: number; palette: Palette }) {
  const dotR = Math.max(0.45, s * 0.075);
  return (
    <g>
      {sym.shape === "circle" ? (
        <circle cx={r(cx)} cy={r(cy)} r={r(s * 0.45)} fill="none" stroke={palette.ink} strokeWidth={0.45} />
      ) : (
        <rect
          x={r(cx - s * 0.42)}
          y={r(cy - s * 0.42)}
          width={r(s * 0.84)}
          height={r(s * 0.84)}
          rx={r(s * 0.1)}
          fill="none"
          stroke={palette.ink}
          strokeWidth={0.45}
        />
      )}
      {(DOTS[sym.dots] ?? DOTS[1]).map(([dx, dy], i) => (
        <circle key={i} cx={r(cx + dx * s)} cy={r(cy + dy * s)} r={r(dotR)} fill={palette.ink} />
      ))}
    </g>
  );
}

function makeDistractor(rng: Rng, target: Sym, d: Difficulty): Sym {
  const other = target.shape === "circle" ? "square" : "circle";
  const shift = (n: number) => {
    const opts = [n - 1, n + 1].filter((v) => v >= 1 && v <= (d === 3 ? 4 : 3));
    return rng.pick(opts);
  };
  if (d === 1) return { shape: "circle", dots: rng.pick([1, 3]) };
  const mode = rng.int(0, d === 3 ? 2 : 1);
  if (mode === 0) return { shape: other, dots: target.dots };
  if (mode === 1) return { shape: target.shape, dots: shift(target.dots) };
  return { shape: other, dots: shift(target.dots) };
}

export function konzentrationEngine({ area, options, rng, palette }: EngineProps): ReactElement {
  const d = options.difficulty;
  const target: Sym =
    d === 1 ? { shape: "circle", dots: 2 } : { shape: rng.pick(["circle", "square"] as const), dots: rng.int(2, 3) };
  const s = (d === 1 ? 10 : d === 2 ? 8 : 6.5) * ageScale(options.age);
  const countBox = d >= 2;
  const stepX = s * 1.65;
  const rowStep = s * 1.85;

  const boxSize = s * 2 + 6;
  const bx = area.x + area.w / 2 - boxSize / 2;
  const top = area.y + boxSize + 8;
  const usableW = area.w - (countBox ? s * 1.9 : 0);
  const cols = Math.max(4, Math.floor(usableW / stepX));
  const rows = Math.max(2, Math.floor((area.y + area.h - top) / rowStep));
  const startX = area.x + (usableW - cols * stepX) / 2 + stepX / 2;

  const grid: Sym[][] = [];
  for (let rr = 0; rr < rows; rr++) {
    const row = Array.from({ length: cols }, () => (rng.chance(0.3) ? target : makeDistractor(rng, target, d)));
    if (!row.some((x) => same(x, target))) row[rng.int(0, cols - 1)] = target;
    grid.push(row);
  }

  return (
    <g>
      <rect
        x={r(bx)}
        y={r(area.y)}
        width={r(boxSize)}
        height={r(boxSize)}
        rx={3}
        fill={palette.color ? palette.softAccent : "none"}
        stroke={palette.mark}
        strokeWidth={0.7}
      />
      <SymbolGlyph sym={target} cx={bx + boxSize / 2} cy={area.y + boxSize / 2} s={s * 1.6} palette={palette} />
      {grid.map((row, rr) => {
        const cy = top + rowStep * rr + s / 2;
        return (
          <g key={rr}>
            {palette.color && d >= 2 && rr % 2 === 1 ? (
              <rect
                x={r(area.x)}
                y={r(cy - rowStep / 2)}
                width={r(area.w)}
                height={r(rowStep)}
                fill={palette.soft}
                opacity={0.6}
              />
            ) : null}
            {row.map((sym, c) => (
              <SymbolGlyph key={c} sym={sym} cx={startX + c * stepX} cy={cy} s={s} palette={palette} />
            ))}
            {countBox ? (
              <rect
                x={r(area.x + area.w - s * 1.2)}
                y={r(cy - s * 0.55)}
                width={r(s * 1.1)}
                height={r(s * 1.1)}
                rx={1}
                fill="#FFFFFF"
                stroke={palette.guide}
                strokeWidth={0.4}
              />
            ) : null}
          </g>
        );
      })}
    </g>
  );
}
