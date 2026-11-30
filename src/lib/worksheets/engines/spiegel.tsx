import type { ReactElement } from "react";
import type { Rng } from "../rng";
import type { Difficulty } from "../types";
import { type EngineProps, type Pt, pathD, r } from "./common";

// Spiegelbilder: Punkteraster mit senkrechter Spiegelachse. Links eine
// zusammenhängende Figur (Start und Ende auf der Achse), rechts frei.

type G = [number, number]; // [Spalte, Zeile]

const CFG: Record<Difficulty, { k: number; rows: number; len: number; count: number; diag: boolean }> = {
  1: { k: 3, rows: 7, len: 5, count: 2, diag: false },
  2: { k: 4, rows: 9, len: 8, count: 2, diag: true },
  3: { k: 5, rows: 11, len: 12, count: 1, diag: true },
};

function figure(rng: Rng, k: number, rows: number, len: number, diag: boolean): G[] {
  const dirs: G[] = diag
    ? [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]
    : [[1, 0], [-1, 0], [0, 1], [0, -1]];
  for (let attempt = 0; attempt < 150; attempt++) {
    const path: G[] = [[k, rng.int(1, rows - 2)]];
    const seen = new Set<string>([`${path[0][0]},${path[0][1]}`]);
    // Kanten merken, damit sich Diagonalen nicht kreuzen
    const edges = new Set<string>();
    const ek = (a: G, b: G) => {
      const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a];
      return `${p[0]},${p[1]}-${q[0]},${q[1]}`;
    };
    const add = (a: G, b: G) => {
      path.push(b);
      seen.add(`${b[0]},${b[1]}`);
      edges.add(ek(a, b));
    };
    let closed = false;
    for (let step = 0; step < len * 3; step++) {
      const [c, rr] = path[path.length - 1];
      const done = path.length - 1;
      const cand = dirs
        .map(([dc, dr]): G => [c + dc, rr + dr])
        .filter(
          ([nc, nr]) =>
            nc >= 0 &&
            nc <= k &&
            nr >= 0 &&
            nr < rows &&
            !seen.has(`${nc},${nr}`) &&
            !(c === k && nc === k) &&
            !(nc !== c && nr !== rr && edges.has(ek([nc, rr], [c, nr]))),
        );
      if (cand.length === 0) break;
      if (done >= len - 1) {
        const toAxis = cand.filter(([nc]) => nc === k);
        const cur: G = [c, rr];
        if (toAxis.length > 0) {
          add(cur, rng.pick(toAxis));
          closed = true;
          break;
        }
        const closer = cand.filter(([nc]) => nc > c);
        add(cur, rng.pick(closer.length > 0 ? closer : cand));
      } else {
        const off = cand.filter(([nc]) => nc < k);
        add([c, rr], rng.pick(off.length > 0 ? off : cand));
      }
    }
    const minC = Math.min(...path.map((p) => p[0]));
    if (closed && path.length - 1 >= len && minC <= k - 2) return path;
  }
  const mid = Math.floor(rows / 2);
  return [
    [k, 1],
    [k - 2, mid],
    [k, rows - 2],
  ];
}

export function spiegelEngine({ area, options, rng, palette }: EngineProps): ReactElement {
  const { k, rows, len, count, diag } = CFG[options.difficulty];
  const cols = 2 * k + 1;
  const gap = 16;
  const blockH = (area.h - (count - 1) * gap) / count;
  const cell = Math.min((area.w * 0.86) / (cols - 1), (blockH - 8) / (rows - 1));
  const gw = (cols - 1) * cell;
  const gh = (rows - 1) * cell;
  const figW = options.difficulty === 1 ? 1.1 : 0.9;

  return (
    <g>
      {Array.from({ length: count }, (_, b) => {
        const ox = area.x + (area.w - gw) / 2;
        const oy = area.y + b * (blockH + gap) + (blockH - gh) / 2;
        const fig = figure(rng, k, rows, len, diag);
        const pts: Pt[] = fig.map(([c, rr]) => [ox + c * cell, oy + rr * cell]);
        const ax = ox + k * cell;
        const dots: ReactElement[] = [];
        for (let c = 0; c < cols; c++) {
          for (let rr = 0; rr < rows; rr++) {
            dots.push(
              <circle key={`${c}-${rr}`} cx={r(ox + c * cell)} cy={r(oy + rr * cell)} r={0.6} fill={palette.muted} />,
            );
          }
        }
        return (
          <g key={b}>
            <path
              d={`M${r(ax)} ${r(oy - 4)}V${r(oy + gh + 4)}`}
              stroke={palette.color ? palette.accent : palette.ink}
              strokeWidth={palette.color ? 1.1 : 0.6}
              strokeDasharray={palette.color ? undefined : "2 1.4"}
              strokeLinecap="round"
            />
            {dots}
            <path
              d={pathD(pts)}
              fill="none"
              stroke={palette.mark}
              strokeWidth={figW}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        );
      })}
    </g>
  );
}
