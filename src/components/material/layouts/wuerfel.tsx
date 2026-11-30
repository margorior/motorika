import { Motif } from "@/components/motif";
import { t } from "@/lib/i18n";
import { fitFontSize, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { A4, Page, Scissors, TextLines, cutStroke, foldStroke, type Ctx } from "../shared";

type Content = MaterialContentMap["wuerfel"];

const S = 55; // Kantenlänge einer Würfelseite in mm
const TAB = 9; // Tiefe der Klebelaschen
const TAPER = 8; // Abschrägung der Laschen

type Pt = [number, number];
type Edge = "top" | "right" | "bottom" | "left";

// Kreuznetz: Spalte 1 = vier Seiten untereinander, links/rechts je eine Kappe.
const FACES: Array<{ col: number; row: number }> = [
  { col: 1, row: 0 }, // A
  { col: 0, row: 1 }, // B
  { col: 1, row: 1 }, // C
  { col: 2, row: 1 }, // D
  { col: 1, row: 2 }, // E
  { col: 1, row: 3 }, // F
];

// Außenkanten: mit Lasche (true) oder nur Schnitt (false). Innenkanten = Falz.
const OUTER: Record<number, Partial<Record<Edge, boolean>>> = {
  0: { top: false, left: false, right: false },
  1: { top: true, bottom: true, left: true },
  2: {},
  3: { top: true, bottom: true, right: true },
  4: { left: false, right: false },
  5: { left: false, right: false, bottom: true },
};

function edgePoints(x: number, y: number, edge: Edge): { a: Pt; b: Pt; n: Pt } {
  switch (edge) {
    case "top":
      return { a: [x, y], b: [x + S, y], n: [0, -1] };
    case "right":
      return { a: [x + S, y], b: [x + S, y + S], n: [1, 0] };
    case "bottom":
      return { a: [x + S, y + S], b: [x, y + S], n: [0, 1] };
    case "left":
      return { a: [x, y + S], b: [x, y], n: [-1, 0] };
  }
}

function tabPath(a: Pt, b: Pt, n: Pt): string {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d: Pt = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const p1: Pt = [a[0] + n[0] * TAB + d[0] * TAPER, a[1] + n[1] * TAB + d[1] * TAPER];
  const p2: Pt = [b[0] + n[0] * TAB - d[0] * TAPER, b[1] + n[1] * TAB - d[1] * TAPER];
  return `M${r(a[0])} ${r(a[1])} L${r(p1[0])} ${r(p1[1])} L${r(p2[0])} ${r(p2[1])} L${r(b[0])} ${r(b[1])}`;
}

export function WuerfelLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font } = ctx;
  const x0 = (A4.w - 3 * S) / 2; // 22.5
  const y0 = 34;
  const faces = content.faces.slice(0, 6);

  return (
    <Page ctx={ctx} title={content.title} label={content.title}>
      {/* Laschen */}
      {FACES.map((f, i) =>
        (Object.entries(OUTER[i]) as Array<[Edge, boolean]>)
          .filter(([, hasTab]) => hasTab)
          .map(([edge]) => {
            const fx = x0 + f.col * S;
            const fy = y0 + f.row * S;
            const { a, b, n } = edgePoints(fx, fy, edge);
            const mid: Pt = [(a[0] + b[0]) / 2 + n[0] * TAB * 0.5, (a[1] + b[1]) / 2 + n[1] * TAB * 0.5];
            const vertical = edge === "left" || edge === "right";
            return (
              <g key={`tab-${i}-${edge}`}>
                <path d={`${tabPath(a, b, n)} Z`} fill={p.softPrimary} stroke="none" />
                <path d={tabPath(a, b, n)} {...cutStroke(ctx)} />
                <text
                  x={r(mid[0])}
                  y={r(mid[1] + 1.1)}
                  fontSize={3}
                  textAnchor="middle"
                  fill={p.muted}
                  transform={vertical ? `rotate(-90 ${r(mid[0])} ${r(mid[1])})` : undefined}
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  {t.app.material.labels.glueTab}
                </text>
              </g>
            );
          }),
      )}

      {/* Seiten mit Inhalt */}
      {FACES.map((f, i) => {
        const fx = x0 + f.col * S;
        const fy = y0 + f.row * S;
        const face = faces[i];
        let fit = fitFontSize(face?.text ?? "", S - 9, 3, 5.2, 4.2);
        if (fit.lines[fit.lines.length - 1]?.endsWith("…")) {
          fit = fitFontSize(face?.text ?? "", S - 9, 4, 4.2, 3.6);
        }
        const { fontSize, lines } = fit;
        return (
          <g key={`face-${i}`}>
            <rect x={r(fx)} y={r(fy)} width={S} height={S} {...foldStroke(ctx)} fill={p.paper} />
            <circle cx={r(fx + S / 2)} cy={r(fy + 19)} r={12.5} fill={ctx.color ? (i % 2 ? p.softAccent : p.softPrimary) : p.paper} />
            {face ? (
              <Motif name={face.motif} x={r(fx + S / 2 - 9)} y={r(fy + 10)} size={18} color={ctx.color ? p.primary : p.ink} strokeWidth={1.5} />
            ) : null}
            <TextLines
              lines={lines}
              x={fx + S / 2}
              centerY={fy + 42.5}
              fontSize={fontSize}
              weight={700}
              fill={p.ink}
              font={font}
              lineHeight={1.2}
            />
          </g>
        );
      })}

      {/* Schnittkanten ohne Lasche */}
      {FACES.map((f, i) =>
        (Object.entries(OUTER[i]) as Array<[Edge, boolean]>)
          .filter(([, hasTab]) => !hasTab)
          .map(([edge]) => {
            const { a, b } = edgePoints(x0 + f.col * S, y0 + f.row * S, edge);
            return (
              <line
                key={`cut-${i}-${edge}`}
                x1={r(a[0])}
                y1={r(a[1])}
                x2={r(b[0])}
                y2={r(b[1])}
                {...cutStroke(ctx)}
              />
            );
          }),
      )}

      <Scissors x={x0 + S + 3} y={y0 - 7.5} size={6} ctx={ctx} />

      {/* Hinweise */}
      <g>
        <TextLines
          lines={[t.app.material.cutHint]}
          x={A4.w / 2}
          y={y0 + 4 * S + TAB + 9}
          fontSize={3.8}
          fill={p.muted}
          font="var(--font-sans)"
        />
        <TextLines
          lines={[t.app.material.glueHint]}
          x={A4.w / 2}
          y={y0 + 4 * S + TAB + 14.5}
          fontSize={3.8}
          fill={p.muted}
          font="var(--font-sans)"
        />
        <line
          x1={r(A4.w / 2 - 62)}
          y1={r(y0 + 4 * S + TAB + 18.5)}
          x2={r(A4.w / 2 - 52)}
          y2={r(y0 + 4 * S + TAB + 18.5)}
          {...cutStroke(ctx)}
        />
        <text
          x={r(A4.w / 2 - 50)}
          y={r(y0 + 4 * S + TAB + 19.6)}
          fontSize={3}
          fill={p.muted}
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {`= ${t.app.material.labels.cutLegend}`}
        </text>
        <line
          x1={r(A4.w / 2 + 14)}
          y1={r(y0 + 4 * S + TAB + 18.5)}
          x2={r(A4.w / 2 + 24)}
          y2={r(y0 + 4 * S + TAB + 18.5)}
          {...foldStroke(ctx)}
          strokeWidth={0.5}
        />
        <text
          x={r(A4.w / 2 + 26)}
          y={r(y0 + 4 * S + TAB + 19.6)}
          fontSize={3}
          fill={p.muted}
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {`= ${t.app.material.labels.foldLegend}`}
        </text>
      </g>
    </Page>
  );
}
