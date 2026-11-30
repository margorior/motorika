import { Motif } from "@/components/motif";
import { charsFor, fitFontSize, wrapText, r } from "@/lib/material/text";
import type { MotifKey } from "@/lib/motifs";
import type { IlluSpec, MaterialContentMap } from "@/lib/material/types";
import { MARGIN, Page, Pic, TextLines, type Ctx } from "../shared";

type Content = MaterialContentMap["wuerfelspiel"];

const COLS = 5;
const GAP = 5;

type Cell = { kind: "start" | "field" | "goal"; text: string; motif: MotifKey; illu?: IlluSpec; number: number };

export function WuerfelspielLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font, t } = ctx;
  const fields = content.fields.slice(0, 24);

  // Spielregeln (unten) – Höhe zuerst bestimmen
  const ruleSize = 4;
  const ruleChars = charsFor(178, ruleSize);
  const ruleBlocks = content.rules.slice(0, 4).map((rule) => wrapText(rule, ruleChars).slice(0, 2));
  const ruleLines = ruleBlocks.flatMap((block, bi) =>
    block.map((line, li) => ({
      text: li === 0 ? `${bi + 1}. ${line}` : line,
      indent: li === 0 ? 2 : 7,
    })),
  );
  const rulesH = 9 + ruleLines.length * ruleSize * 1.3;
  const rulesTop = 284 - rulesH;

  const cells: Cell[] = [
    { kind: "start", text: t.app.material.start, motif: "footprints", number: 0 },
    ...fields.map((f, i) => ({ kind: "field" as const, text: f.text, motif: f.motif, illu: f.illu, number: i + 1 })),
    { kind: "goal", text: t.app.material.goal_, motif: "crown", number: fields.length + 1 },
  ];
  const rows = Math.ceil(cells.length / COLS);
  const boardTop = 27;
  const boardBottom = rulesTop - 6;
  const cellW = (210 - 2 * MARGIN - (COLS - 1) * GAP) / COLS;
  const cellH = Math.min(36, (boardBottom - boardTop - (rows - 1) * GAP) / rows);

  const pos = (k: number) => {
    const row = Math.floor(k / COLS);
    const inRow = k % COLS;
    const col = row % 2 === 0 ? inRow : COLS - 1 - inRow;
    return { x: MARGIN + col * (cellW + GAP), y: boardTop + row * (cellH + GAP) };
  };
  // Regeln direkt unter dem Spielplan, nicht am Seitenende
  const boardEnd = boardTop + rows * cellH + (rows - 1) * GAP;
  const rulesY = Math.min(rulesTop, boardEnd + 12);
  const pathColor = ctx.color ? p.accent : p.line;
  const stroke = ctx.color ? p.primary : p.ink;
  const textLinesMax = Math.max(2, Math.floor((cellH - 11) / 4.3));

  return (
    <Page ctx={ctx} title={content.title} label={content.title}>
      {/* Verbindungen (Spielweg) */}
      {cells.slice(0, -1).map((_, k) => {
        const a = pos(k);
        const b = pos(k + 1);
        return (
          <line
            key={`path-${k}`}
            x1={r(a.x + cellW / 2)}
            y1={r(a.y + cellH / 2)}
            x2={r(b.x + cellW / 2)}
            y2={r(b.y + cellH / 2)}
            stroke={pathColor}
            strokeWidth={3}
            strokeLinecap="round"
          />
        );
      })}

      {cells.map((cell, k) => {
        const { x, y } = pos(k);
        const special = cell.kind !== "field";
        const fill = special
          ? ctx.color
            ? p.accent
            : p.softPrimary
          : ctx.color && k % 2 === 0
            ? p.softPrimary
            : p.paper;
        if (special) {
          return (
            <g key={k}>
              <rect x={r(x)} y={r(y)} width={r(cellW)} height={r(cellH)} rx={5} fill={fill} stroke={stroke} strokeWidth={0.7} />
              <Motif
                name={cell.motif}
                x={r(x + cellW / 2 - 6)}
                y={r(y + 4)}
                size={12}
                color={ctx.color ? p.onAccent : p.ink}
                strokeWidth={1.6}
              />
              <text
                x={r(x + cellW / 2)}
                y={r(y + cellH - 6)}
                fontSize={6}
                fontWeight={700}
                textAnchor="middle"
                fill={ctx.color ? p.onAccent : p.ink}
                style={{ fontFamily: font }}
              >
                {cell.text}
              </text>
            </g>
          );
        }
        const showMotif = Boolean(cell.illu) || cell.number % 3 === 1;
        const maxLines = showMotif ? Math.max(2, textLinesMax - 1) : textLinesMax;
        const text = fitFontSize(cell.text, cellW - 5, maxLines, 4, 3.2);
        return (
          <g key={k}>
            <rect x={r(x)} y={r(y)} width={r(cellW)} height={r(cellH)} rx={5} fill={fill} stroke={stroke} strokeWidth={0.5} />
            <circle cx={r(x + 5.2)} cy={r(y + 5.2)} r={3.4} fill={stroke} />
            <text
              x={r(x + 5.2)}
              y={r(y + 6.4)}
              fontSize={3.4}
              fontWeight={700}
              textAnchor="middle"
              fill={p.onPrimary}
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {cell.number}
            </text>
            {showMotif ? (
              <Pic
                motif={cell.motif}
                illu={cell.illu}
                x={x + cellW - 10.5}
                y={y + 2}
                size={8.5}
                color={stroke}
                strokeWidth={1.7}
                ctx={ctx}
                scale={1.4}
              />
            ) : null}
            <TextLines
              lines={text.lines}
              x={x + cellW / 2}
              centerY={y + cellH / 2 + (showMotif ? 4.5 : 3.2)}
              fontSize={text.fontSize}
              weight={600}
              fill={p.ink}
              font={font}
              lineHeight={1.18}
            />
          </g>
        );
      })}

      {/* Spielregeln */}
      <text
        x={MARGIN + 2}
        y={r(rulesY + 4)}
        fontSize={4.6}
        fontWeight={700}
        fill={p.ink}
        style={{ fontFamily: font }}
      >
        {t.app.material.labels.rules}
      </text>
      {ruleLines.map((line, i) => (
        <text
          key={i}
          x={MARGIN + line.indent}
          y={r(rulesY + 10 + i * ruleSize * 1.3)}
          fontSize={ruleSize}
          fill={p.ink}
          style={{ fontFamily: font }}
        >
          {line.text}
        </text>
      ))}
    </Page>
  );
}
