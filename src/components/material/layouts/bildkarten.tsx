import { fitFontSize, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { CutRect, MARGIN, Page, Pic, Scissors, TextLines, chunk, gridCells, type Ctx } from "../shared";

type Content = MaterialContentMap["bildkarten"];

export function BildkartenLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font } = ctx;
  const area = { x: MARGIN, y: 27, w: 210 - 2 * MARGIN, h: 256 };
  const cells = gridCells(3, 4, area, 4);
  const pages = chunk(content.cards, 12);
  return (
    <>
      {pages.map((cards, pi) => (
        <Page key={pi} ctx={ctx} title={content.title} label={`${content.title} ${pi + 1}`}>
          {cards.map((card, i) => {
            const { x, y, w, h } = cells[i];
            const word = fitFontSize(card.word, w - 8, 2, 6.5, 4.2);
            return (
              <g key={i}>
                <CutRect x={x} y={y} w={w} h={h} ctx={ctx} rx={4} />
                <circle
                  cx={r(x + w / 2)}
                  cy={r(y + 23)}
                  r={17}
                  fill={
                    ctx.color ? ((pi * 12 + i) % 2 === 0 ? p.softAccent : p.softPrimary) : p.paper
                  }
                />
                <Pic
                  motif={card.motif}
                  illu={card.illu}
                  x={x + w / 2 - 13}
                  y={y + 10}
                  size={26}
                  color={ctx.color ? p.primary : p.ink}
                  strokeWidth={1.4}
                  ctx={ctx}
                  scale={1.7}
                />
                <TextLines
                  lines={word.lines}
                  x={x + w / 2}
                  centerY={y + h - 11}
                  fontSize={word.fontSize}
                  weight={700}
                  fill={p.ink}
                  font={font}
                  lineHeight={1.15}
                />
              </g>
            );
          })}
          <Scissors x={area.x + area.w - 7} y={area.y - 6.5} size={5.5} ctx={ctx} />
        </Page>
      ))}
    </>
  );
}
