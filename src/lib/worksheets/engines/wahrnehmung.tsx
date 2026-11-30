import type { ReactElement } from "react";
import { Motif } from "@/components/motif";
import type { MotifKey } from "@/lib/motifs";
import type { Difficulty } from "../types";
import { type EngineProps, type Palette, type Pt, pathD, r } from "./common";

// Visuelle Wahrnehmung: Vorlage im Kasten, darunter ein Raster. Das Kind
// kreist alle identischen Figuren ein. Stufe 1: verschiedene Motive,
// Stufe 2: gedrehte Varianten, Stufe 3: gedreht und gespiegelt.

type Poly = { pts: Pt[]; closed: boolean };
type ShapeName = "L" | "flag" | "hook";

const SHAPES: Record<ShapeName, Poly[]> = {
  L: [
    {
      pts: [[-0.55, -0.95], [-0.15, -0.95], [-0.15, 0.55], [0.6, 0.55], [0.6, 0.95], [-0.55, 0.95]],
      closed: true,
    },
  ],
  flag: [
    { pts: [[-0.55, 0.95], [-0.55, -0.95]], closed: false },
    { pts: [[-0.55, -0.95], [0.7, -0.55], [-0.55, -0.15]], closed: true },
    { pts: [[-0.85, 0.95], [-0.25, 0.95]], closed: false },
  ],
  hook: [
    { pts: [[-0.6, 0.9], [-0.6, -0.3], [0.55, -0.3]], closed: false },
    { pts: [[0.2, -0.65], [0.55, -0.3], [0.2, 0.05]], closed: false },
  ],
};

type Tf = { rot: number; mir: boolean };
const sameTf = (a: Tf, b: Tf) => a.rot === b.rot && a.mir === b.mir;

function applyTf([x, y]: Pt, tf: Tf): Pt {
  let px = tf.mir ? -x : x;
  let py = y;
  for (let i = 0; i < tf.rot; i++) [px, py] = [-py, px];
  return [px, py];
}

const OTHER_MOTIFS: MotifKey[] = ["sun", "apple", "fish", "star", "heart", "flower", "ball", "car", "bird", "leaf", "house", "cloud"];

type Item = { kind: "motif"; motif: MotifKey } | { kind: "shape"; tf: Tf };

function Figure({
  item,
  shape,
  cx,
  cy,
  size,
  palette,
  sw,
}: {
  item: Item;
  shape: ShapeName;
  cx: number;
  cy: number;
  size: number;
  palette: Palette;
  sw: number;
}) {
  if (item.kind === "motif") {
    return (
      <Motif
        name={item.motif}
        x={cx - size / 2}
        y={cy - size / 2}
        size={size}
        color={palette.ink}
        fill={palette.color ? palette.softAccent : "none"}
        strokeWidth={1.4}
      />
    );
  }
  const tf = item.tf;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {SHAPES[shape].map((poly, i) => (
        <path
          key={i}
          d={pathD(
            poly.pts.map((p): Pt => {
              const q = applyTf(p, tf);
              return [cx + (q[0] * size) / 2, cy + (q[1] * size) / 2];
            }),
            poly.closed,
          )}
          fill={poly.closed && palette.color ? palette.soft : "none"}
          stroke={palette.ink}
          strokeWidth={sw}
        />
      ))}
    </g>
  );
}

const GRID: Record<Difficulty, [number, number]> = { 1: [3, 4], 2: [4, 5], 3: [5, 6] };

export function wahrnehmungEngine({ area, options, rng, palette, motif }: EngineProps): ReactElement {
  const d = options.difficulty;
  const [rows, cols] = GRID[d];
  const total = rows * cols;
  const shape = rng.pick<ShapeName>(["L", "flag", "hook"]);
  const sw = d === 3 ? 0.6 : 0.7;

  let model: Item;
  let distractor: () => Item;
  let targets: number;
  if (d === 1) {
    model = { kind: "motif", motif };
    const pool = rng.shuffle(OTHER_MOTIFS.filter((m) => m !== motif)).slice(0, 3);
    distractor = () => ({ kind: "motif", motif: rng.pick(pool) });
    targets = rng.int(3, 4);
  } else if (d === 2) {
    const mt: Tf = { rot: rng.int(0, 3), mir: false };
    model = { kind: "shape", tf: mt };
    const rots = [0, 1, 2, 3].filter((x) => x !== mt.rot);
    distractor = () => ({ kind: "shape", tf: { rot: rng.pick(rots), mir: false } });
    targets = rng.int(4, 6);
  } else {
    const mt: Tf = { rot: rng.int(0, 3), mir: rng.chance(0.5) };
    model = { kind: "shape", tf: mt };
    const all: Tf[] = [];
    for (let rot = 0; rot < 4; rot++) for (const mir of [false, true]) all.push({ rot, mir });
    const others = all.filter((t) => !sameTf(t, mt));
    const near: Tf = { rot: mt.rot, mir: !mt.mir }; // Spiegelbild = naher Ablenker
    distractor = () => ({ kind: "shape", tf: rng.chance(0.35) ? near : rng.pick(others) });
    targets = rng.int(5, 8);
  }

  const order = rng.shuffle(Array.from({ length: total }, (_, i) => i));
  const isTarget = new Set(order.slice(0, targets));
  const items: Item[] = Array.from({ length: total }, (_, i) => (isTarget.has(i) ? model : distractor()));

  // Vorlage oben
  const mb = Math.min(32, area.h * 0.2);
  const bx = area.x + area.w / 2 - mb / 2;
  const gridTop = area.y + mb + 9;
  const gridH = area.y + area.h - gridTop;
  const cw = area.w / cols;
  const ch = gridH / rows;
  const fs = Math.min(cw, ch) * 0.6;

  return (
    <g>
      <rect
        x={r(bx)}
        y={r(area.y)}
        width={r(mb)}
        height={r(mb)}
        rx={3}
        fill={palette.color ? palette.softAccent : "none"}
        stroke={palette.mark}
        strokeWidth={0.7}
      />
      <Figure
        item={model}
        shape={shape}
        cx={bx + mb / 2}
        cy={area.y + mb / 2}
        size={mb * 0.62}
        palette={palette}
        sw={sw}
      />
      <path
        d={`M${r(area.x)} ${r(gridTop - 4.5)}H${r(area.x + area.w)}`}
        stroke={palette.guide}
        strokeWidth={0.4}
        strokeDasharray="1.5 1.5"
      />
      {items.map((item, i) => {
        const c = i % cols;
        const rr = Math.floor(i / cols);
        return (
          <Figure
            key={i}
            item={item}
            shape={shape}
            cx={area.x + cw * (c + 0.5)}
            cy={gridTop + ch * (rr + 0.5)}
            size={fs}
            palette={palette}
            sw={sw}
          />
        );
      })}
    </g>
  );
}
