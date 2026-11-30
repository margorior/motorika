import type { ReactElement } from "react";
import type { Difficulty } from "../types";
import {
  type EngineProps,
  type Pt,
  Lineatur,
  StartDot,
  TAU,
  ageScale,
  pathD,
  strokeFor,
  traceDash,
} from "./common";

// Schwungübungen: Reihen graphomotorischer Grundformen. Pro Reihe ein
// durchgezogenes Beispiel, danach gestrichelte Linie zum Nachspuren.

type Kind = "wave" | "garland" | "arcade" | "zigzag" | "maeander" | "loops" | "spiral";

const KINDS: Record<Difficulty, Kind[]> = {
  1: ["wave", "garland", "arcade", "zigzag"],
  2: ["wave", "garland", "arcade", "zigzag", "maeander", "loops"],
  3: ["loops", "maeander", "spiral", "garland", "zigzag", "wave", "arcade"],
};
const ROWS: Record<Difficulty, number> = { 1: 4, 2: 5, 3: 6 };
/** Höhe der Form (mm) */
const AMP: Record<Difficulty, number> = { 1: 18, 2: 13, 3: 9.5 };
/** Periodenlänge relativ zur Höhe */
const PERIOD: Record<Kind, number> = {
  wave: 1.5,
  garland: 1.0,
  arcade: 1.0,
  zigzag: 0.75,
  maeander: 1.1,
  loops: 0.7,
  spiral: 1.25,
};
/** Stützpunkte pro Periode (Ecken bei Zickzack/Mäander exakt getroffen) */
const STEPS: Record<Kind, number> = {
  wave: 24,
  garland: 24,
  arcade: 24,
  zigzag: 2,
  maeander: 4,
  loops: 40,
  spiral: 0,
};

/** Punkt der Form zum Parameter t (t = Anzahl Perioden ab Start). */
function at(kind: Kind, t: number, x0: number, base: number, a: number, L: number): Pt {
  const f = t - Math.floor(t);
  switch (kind) {
    case "wave":
      return [x0 + t * L, base - a / 2 - (a / 2) * Math.sin(TAU * t)];
    case "garland":
      return [x0 + t * L, base - a + a * Math.abs(Math.sin(Math.PI * t))];
    case "arcade":
      return [x0 + t * L, base - a * Math.abs(Math.sin(Math.PI * t))];
    case "zigzag":
      return [x0 + t * L, base - a * (1 - Math.abs(2 * f - 1))];
    case "maeander": {
      const bx = x0 + Math.floor(t) * L;
      if (f < 0.25) return [bx, base - a * (f / 0.25)];
      if (f < 0.5) return [bx + (L / 2) * ((f - 0.25) / 0.25), base - a];
      if (f < 0.75) return [bx + L / 2, base - a + a * ((f - 0.5) / 0.25)];
      return [bx + L / 2 + (L / 2) * ((f - 0.75) / 0.25), base];
    }
    case "loops": {
      // Trochoide: Schleifen oben ("llll"), startet auf der Grundlinie
      const s = L / TAU;
      const d = a / 2;
      const th = Math.PI + TAU * t;
      return [x0 + s * (th - Math.PI) - d * Math.sin(th), base - d * (1 + Math.cos(th))];
    }
    default:
      return [x0 + t * L, base];
  }
}

function sample(kind: Kind, t0: number, t1: number, x0: number, base: number, a: number, L: number): Pt[] {
  const n = Math.max(1, Math.round((t1 - t0) * STEPS[kind]));
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) out.push(at(kind, t0 + ((t1 - t0) * i) / n, x0, base, a, L));
  return out;
}

/** Schnecke (archimedische Spirale) von innen nach außen. */
function spiral(cx: number, cy: number, R: number, turns: number): Pt[] {
  const n = Math.round(turns * 36);
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const th = (TAU * turns * i) / n;
    const rr = (R * i) / n;
    out.push([cx + rr * Math.cos(th), cy + rr * Math.sin(th)]);
  }
  return out;
}

type Row = { example: Pt[][]; trace: Pt[][]; start: Pt; dir: Pt };

function buildRow(
  kind: Kind,
  d: Difficulty,
  x0: number,
  xEnd: number,
  base: number,
  a: number,
  periodScale: number,
): Row {
  if (kind === "spiral") {
    const U = a * PERIOD.spiral * Math.max(1, periodScale);
    const count = Math.max(2, Math.floor((xEnd - x0) / U));
    const units = Array.from({ length: count }, (_, j) =>
      spiral(x0 + U * (j + 0.5), base - a / 2, a / 2, d === 3 ? 2.25 : 1.75),
    );
    const traceCount = d === 3 ? Math.max(2, Math.ceil(count * 0.6)) : count;
    const first = units[0];
    return {
      example: [first],
      trace: units.slice(1, traceCount),
      start: first[0],
      dir: [first[4][0] - first[0][0], first[4][1] - first[0][1]],
    };
  }
  let sx = x0;
  let W = xEnd - x0;
  if (kind === "loops") {
    sx = x0 + a * 0.35;
    W -= a * 0.7;
  }
  const periods = Math.max(2, Math.round(W / (a * PERIOD[kind] * periodScale)));
  const L = W / periods;
  const ex = d === 1 ? 2 : 1;
  // Stufe 3: nur gut die Hälfte vorgespurt, danach frei weiter
  const tEnd = d === 3 ? Math.min(periods, Math.max(ex + 1, Math.ceil(periods * 0.55))) : periods;
  const example = sample(kind, 0, ex, sx, base, a, L);
  return {
    example: [example],
    trace: [sample(kind, ex, tEnd, sx, base, a, L)],
    start: example[0],
    dir: [example[1][0] - example[0][0], example[1][1] - example[0][1]],
  };
}

export function schwungEngine({ area, options, rng, palette }: EngineProps): ReactElement {
  const d = options.difficulty;
  const lines = options.writingLines;
  const kinds = rng.shuffle(KINDS[d]);
  const minGap = lines ? 5 : 8;
  const topPad = 4;
  const factor = lines ? 1 / 0.7 : 1; // Form reicht von Grundlinie bis Oberlinie
  // So viele Reihen wie auf die Seite passen (mindestens ROWS[d], höchstens 12)
  let a = AMP[d] * ageScale(options.age);
  const fit = Math.floor((area.h - topPad + minGap) / (a * factor + minGap));
  const n = Math.min(12, Math.max(ROWS[d], fit));
  a = Math.min(a, (area.h - topPad - (n - 1) * minGap) / n / factor);
  const blockH = a * factor;
  const gap = n > 1 ? (area.h - topPad - n * blockH) / (n - 1) : minGap;
  const sw = strokeFor(options.age, d);
  const dash = traceDash(sw);
  const x0 = area.x + 8;
  const xEnd = area.x + area.w - 3;

  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const kind = kinds[i % kinds.length];
        // Wiederholte Formen im engeren Rhythmus
        const periodScale = i >= kinds.length ? 0.75 : 1;
        const top = area.y + topPad + i * (blockH + gap);
        const base = top + a;
        const row = buildRow(kind, d, x0, xEnd, base, a, periodScale);
        return (
          <g key={`${kind}-${i}`}>
            {lines ? <Lineatur x={area.x} y={top} w={area.w} h={blockH} palette={palette} /> : null}
            {row.trace.map((pts, j) => (
              <path
                key={`t${j}`}
                d={pathD(pts)}
                fill="none"
                stroke={palette.trace}
                strokeWidth={sw}
                strokeDasharray={dash}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            {row.example.map((pts, j) => (
              <path
                key={`e${j}`}
                d={pathD(pts)}
                fill="none"
                stroke={palette.mark}
                strokeWidth={sw}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
            <StartDot p={row.start} dir={row.dir} palette={palette} />
          </g>
        );
      })}
    </g>
  );
}
