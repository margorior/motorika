import type { ReactElement } from "react";
import { Motif } from "@/components/motif";
import type { EngineProps } from "./common";
import { r } from "./common";

// Perfektes Labyrinth (Recursive Backtracker, seeded). Eingang oben links,
// Ausgang unten rechts. Keine Lösung eingezeichnet.

export function labyrinthEngine({ area, options, rng, palette, motif }: EngineProps): ReactElement {
  const d = options.difficulty;
  const [cols, rows] =
    d === 1 ? (options.age <= 4 ? [5, 6] : [6, 8]) : d === 2 ? [9, 12] : [13, 17];
  const ms = 14; // Motivgröße Start/Ziel
  const availH = area.h - 2 * (ms + 3);
  const cell = Math.min(area.w / cols, availH / rows);
  const mw = cols * cell;
  const mh = rows * cell;
  const mx = area.x + (area.w - mw) / 2;
  const my = area.y + ms + 3 + (availH - mh) / 2;

  // Generierung
  const N = cols * rows;
  const right = new Array<boolean>(N).fill(true);
  const bottom = new Array<boolean>(N).fill(true);
  const seen = new Array<boolean>(N).fill(false);
  const stack: number[] = [0];
  seen[0] = true;
  while (stack.length > 0) {
    const cur = stack[stack.length - 1];
    const c = cur % cols;
    const rr = Math.floor(cur / cols);
    const nb: number[] = [];
    if (c > 0 && !seen[cur - 1]) nb.push(cur - 1);
    if (c < cols - 1 && !seen[cur + 1]) nb.push(cur + 1);
    if (rr > 0 && !seen[cur - cols]) nb.push(cur - cols);
    if (rr < rows - 1 && !seen[cur + cols]) nb.push(cur + cols);
    if (nb.length === 0) {
      stack.pop();
      continue;
    }
    const next = rng.pick(nb);
    if (next === cur + 1) right[cur] = false;
    else if (next === cur - 1) right[next] = false;
    else if (next === cur + cols) bottom[cur] = false;
    else bottom[next] = false;
    seen[next] = true;
    stack.push(next);
  }

  // Wände als ein Pfad
  let walls = `M${r(mx + cell)} ${r(my)}H${r(mx + mw)}M${r(mx)} ${r(my)}V${r(my + mh)}`;
  for (let i = 0; i < N; i++) {
    const c = i % cols;
    const rr = Math.floor(i / cols);
    const x1 = mx + (c + 1) * cell;
    const y1 = my + rr * cell;
    const y2 = y1 + cell;
    if (right[i]) walls += `M${r(x1)} ${r(y1)}V${r(y2)}`;
    if (bottom[i] && i !== N - 1) walls += `M${r(x1 - cell)} ${r(y2)}H${r(x1)}`;
  }

  const sw = d === 1 ? 1.4 : d === 2 ? 1.05 : 0.8;
  const target = motif === "house" ? "star" : "house";
  const stroke = palette.color ? palette.primary : palette.ink;

  return (
    <g>
      <path
        d={walls}
        fill="none"
        stroke={stroke}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Motif
        name={motif}
        x={mx + cell / 2 - ms / 2}
        y={my - ms - 2}
        size={ms}
        color={stroke}
        fill={palette.color ? palette.softAccent : "none"}
        strokeWidth={1.5}
      />
      <Motif
        name={target}
        x={mx + mw - cell / 2 - ms / 2}
        y={my + mh + 2}
        size={ms}
        color={stroke}
        fill={palette.color ? palette.soft : "none"}
        strokeWidth={1.5}
      />
    </g>
  );
}
