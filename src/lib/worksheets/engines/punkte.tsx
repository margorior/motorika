import type { ReactElement } from "react";
import type { MotifKey } from "@/lib/motifs";
import type { Difficulty } from "../types";
import { type EngineProps, type Pt, TAU, centroid, dist, r } from "./common";

// Punkt-zu-Punkt: Umrissformen als Polygone (0–100), auf N Punkte verteilt.
// Ecken bleiben immer erhalten, Zusatzpunkte werden längenproportional verteilt.

type ShapeName = "star" | "house" | "fish" | "heart" | "dino" | "rocket" | "ship" | "butterfly" | "tree";

const POLYS: Record<Exclude<ShapeName, "star" | "heart">, Pt[]> = {
  house: [
    [20, 95], [20, 52], [8, 52], [50, 12], [64, 25], [64, 14], [75, 14], [75, 36], [92, 52], [80, 52], [80, 95],
  ],
  fish: [
    [6, 50], [22, 32], [46, 23], [68, 30], [82, 44], [96, 28], [96, 72], [82, 56], [68, 70], [46, 77], [22, 68],
  ],
  dino: (
    [
      [2, 17], [4.5, 15.2], [9, 12.5], [15, 11.5], [15, 6.5], [15.8, 4.6], [17.5, 4], [19.4, 4.7], [20, 6],
      [19.2, 7.2], [17, 7.5], [17, 12.5], [17, 19], [15.5, 19], [15.5, 16], [9, 16], [9, 19], [7.5, 19],
      [7.5, 16], [4.5, 16.6],
    ] as Pt[]
  ).map(([x, y]) => [x * 4.5, y * 4.5] as Pt),
  rocket: [
    [50, 4], [62, 20], [66, 40], [66, 68], [80, 84], [80, 95], [62, 85], [38, 85], [20, 95], [20, 84], [34, 68],
    [34, 40], [38, 20],
  ],
  ship: [
    [8, 64], [47, 64], [47, 8], [86, 57], [53, 57], [53, 64], [92, 64], [78, 86], [22, 86],
  ],
  butterfly: [
    [50, 30], [62, 12], [85, 8], [93, 25], [80, 45], [66, 50], [85, 60], [88, 80], [72, 90], [55, 72], [50, 84],
    [45, 72], [28, 90], [12, 80], [15, 60], [34, 50], [20, 45], [7, 25], [15, 8], [38, 12],
  ],
  tree: [
    [50, 4], [68, 30], [60, 30], [78, 52], [68, 52], [88, 78], [56, 78], [56, 96], [44, 96], [44, 78], [12, 78],
    [32, 52], [22, 52], [40, 30], [32, 30],
  ],
};

function starPoly(): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? 50 : 21;
    out.push([50 + rad * Math.cos(a), 54 + rad * Math.sin(a)]);
  }
  return out;
}

function heartCurve(): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < 360; i++) {
    const t = (TAU * i) / 360;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    out.push([x * 3, y * 3]);
  }
  return out;
}

const MOTIF_SHAPE: Partial<Record<MotifKey, ShapeName>> = {
  star: "star",
  snowflake: "star",
  moon: "star",
  house: "house",
  castle: "house",
  tent: "house",
  fish: "fish",
  shell: "fish",
  heart: "heart",
  dino: "dino",
  rocket: "rocket",
  ship: "ship",
  bug: "butterfly",
  flower: "butterfly",
  tree: "tree",
  leaf: "tree",
};

const POOL: Record<Difficulty, ShapeName[]> = {
  1: ["star", "house", "heart", "fish", "ship"],
  2: ["star", "house", "heart", "fish", "ship", "rocket", "tree", "butterfly"],
  3: ["fish", "rocket", "tree", "butterfly", "dino", "house", "ship"],
};

const TARGET_N: Record<Difficulty, number> = { 1: 10, 2: 20, 3: 35 };

/** Alle Ecken behalten, restliche Punkte längenproportional auf Kanten verteilen. */
function distribute(corners: Pt[], N: number): Pt[] {
  const m = corners.length;
  if (N <= m) return corners;
  const lens = corners.map((p, i) => dist(p, corners[(i + 1) % m]));
  const total = lens.reduce((s, l) => s + l, 0);
  const extra = N - m;
  const raw = lens.map((l) => (extra * l) / total);
  const alloc = raw.map((v) => Math.floor(v));
  let rest = extra - alloc.reduce((s, v) => s + v, 0);
  const order = raw
    .map((v, i): [number, number] => [v - Math.floor(v), i])
    .sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < order.length && rest > 0; k++, rest--) alloc[order[k][1]]++;
  const out: Pt[] = [];
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % m];
    out.push(p);
    for (let j = 1; j <= alloc[i]; j++) {
      const f = j / (alloc[i] + 1);
      out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]);
    }
  });
  return out;
}

/** Geschlossene Kurve gleichmäßig in N Punkte teilen (Start beim ersten Punkt). */
function resample(curve: Pt[], N: number): Pt[] {
  const m = curve.length;
  const cum: number[] = [0];
  for (let i = 0; i < m; i++) cum.push(cum[i] + dist(curve[i], curve[(i + 1) % m]));
  const total = cum[m];
  const out: Pt[] = [];
  let seg = 0;
  for (let k = 0; k < N; k++) {
    const target = (total * k) / N;
    while (seg < m - 1 && cum[seg + 1] < target) seg++;
    const a = curve[seg];
    const b = curve[(seg + 1) % m];
    const len = cum[seg + 1] - cum[seg] || 1;
    const f = (target - cum[seg]) / len;
    out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
  }
  return out;
}

function shapePoints(name: ShapeName, N: number): Pt[] {
  if (name === "heart") return resample(heartCurve(), N % 2 === 0 ? N : N + 1);
  if (name === "star") return distribute(starPoly(), N);
  return distribute(POLYS[name], N);
}

export function punkteEngine({ area, options, rng, palette, fontFamily, motif }: EngineProps): ReactElement {
  const d = options.difficulty;
  const shape = MOTIF_SHAPE[motif] ?? rng.pick(POOL[d]);
  const N = d === 1 && options.age <= 4 ? 8 : TARGET_N[d];
  const raw = shapePoints(shape, N);

  // Einpassen
  const pad = 10;
  const xs = raw.map((p) => p[0]);
  const ys = raw.map((p) => p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const bw = Math.max(...xs) - minX;
  const bh = Math.max(...ys) - minY;
  const s = Math.min((area.w - 2 * pad) / bw, (area.h - 2 * pad) / bh);
  const ox = area.x + (area.w - bw * s) / 2 - minX * s;
  const oy = area.y + (area.h - bh * s) / 2 - minY * s;
  const pts: Pt[] = raw.map(([x, y]) => [ox + x * s, oy + y * s]);
  const c = centroid(pts);

  const fs = d === 1 ? 5 : d === 2 ? 4.2 : 3.5;
  const off = fs * 0.9;
  const dotR = d === 3 ? 0.75 : 0.9;
  const n = pts.length;

  return (
    <g>
      {pts.map((p, i) => {
        const prev = pts[(i - 1 + n) % n];
        const next = pts[(i + 1) % n];
        const tx = next[0] - prev[0];
        const ty = next[1] - prev[1];
        const tl = Math.hypot(tx, ty) || 1;
        let nx = ty / tl;
        let ny = -tx / tl;
        if (nx * (p[0] - c[0]) + ny * (p[1] - c[1]) < 0) {
          nx = -nx;
          ny = -ny;
        }
        const first = i === 0;
        return (
          <g key={i}>
            {first ? (
              <circle
                cx={r(p[0])}
                cy={r(p[1])}
                r={2}
                fill={palette.color ? palette.accent : "#FFFFFF"}
                stroke={palette.ink}
                strokeWidth={0.5}
              />
            ) : null}
            <circle cx={r(p[0])} cy={r(p[1])} r={dotR} fill={palette.ink} />
            <text
              x={r(p[0] + nx * off)}
              y={r(p[1] + ny * off)}
              fontSize={fs}
              fontWeight={first ? 700 : 400}
              textAnchor="middle"
              dominantBaseline="central"
              fill={first && palette.color ? palette.primary : palette.ink}
              style={{ fontFamily }}
            >
              {i + 1}
            </text>
          </g>
        );
      })}
    </g>
  );
}
