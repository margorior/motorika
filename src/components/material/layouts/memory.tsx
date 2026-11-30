import { Motif } from "@/components/motif";
import { charsFor, fitFontSize, fitText, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { CutRect, Page, Pic, Scissors, TextLines, type Ctx } from "../shared";

type Content = MaterialContentMap["memory"];

const COLS = 4;
const CARD = 44;
const GAP = 4;

function grid(count: number, top: number) {
  const width = COLS * CARD + (COLS - 1) * GAP;
  const x0 = (210 - width) / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: x0 + (i % COLS) * (CARD + GAP),
    y: top + Math.floor(i / COLS) * (CARD + GAP),
  }));
}

export function MemoryLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font, t } = ctx;
  const pairs = content.pairs.slice(0, 10);
  const cards = [...pairs, ...pairs];
  const rule = fitText(content.rule, charsFor(186, 4.2), 2);
  const top = 27 + rule.length * 5.4 + 4;
  const cells = grid(cards.length, top);
  const backTitle = `${content.title} – ${t.app.material.labels.backside}`;

  return (
    <>
      <Page ctx={ctx} title={content.title} label={content.title}>
        <TextLines
          lines={rule}
          x={12}
          y={28}
          fontSize={4.2}
          anchor="start"
          fill={p.muted}
          font={font}
          lineHeight={1.3}
        />
        {cards.map((card, i) => {
          const { x, y } = cells[i];
          const label = fitFontSize(card.label, CARD - 6, 2, 4.6, 3.4);
          return (
            <g key={i}>
              <CutRect x={x} y={y} w={CARD} h={CARD} ctx={ctx} rx={3.5} />
              <circle
                cx={r(x + CARD / 2)}
                cy={r(y + 16)}
                r={11.5}
                fill={ctx.color ? ((i % pairs.length) % 2 === 0 ? p.softPrimary : p.softAccent) : p.softPrimary}
              />
              <Pic
                motif={card.motif}
                illu={card.illu}
                x={x + CARD / 2 - 8.5}
                y={y + 7.5}
                size={17}
                color={ctx.color ? p.primary : p.ink}
                strokeWidth={1.5}
                ctx={ctx}
                scale={1.7}
              />
              <TextLines
                lines={label.lines}
                x={x + CARD / 2}
                centerY={y + 35}
                fontSize={label.fontSize}
                weight={700}
                fill={p.ink}
                font={font}
                lineHeight={1.15}
              />
            </g>
          );
        })}
        {cells.length >= COLS ? (
          <Scissors x={cells[COLS - 1].x + CARD - 6} y={top - 6.5} size={5.5} ctx={ctx} />
        ) : null}
      </Page>

      {/* Rückseiten für beidseitigen Druck */}
      <Page ctx={ctx} title={backTitle} label={backTitle}>
        {cards.map((_, i) => {
          const { x, y } = cells[i];
          return (
            <g key={i}>
              <rect
                x={r(x + 1.5)}
                y={r(y + 1.5)}
                width={CARD - 3}
                height={CARD - 3}
                rx={2.5}
                fill={ctx.color ? p.softPrimary : p.paper}
                stroke={ctx.color ? "none" : p.line}
                strokeWidth={0.3}
              />
              {[0, 1, 2].flatMap((row) =>
                [0, 1, 2].map((col) => (
                  <Motif
                    key={`${row}-${col}`}
                    name="star"
                    x={r(x + 6 + col * 12.5)}
                    y={r(y + 6 + row * 12.5)}
                    size={7}
                    color={ctx.color ? ((row + col) % 2 === 0 ? p.primary : p.accent) : p.line}
                    strokeWidth={1.8}
                  />
                )),
              )}
              <CutRect x={x} y={y} w={CARD} h={CARD} ctx={ctx} rx={3.5} />
            </g>
          );
        })}
      </Page>
    </>
  );
}
