import { Motif } from "@/components/motif";
import { t } from "@/lib/i18n";
import { fitFontSize, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { CutRect, MARGIN, Page, Scissors, TextLines, gridCells, type Ctx } from "../shared";

type Content = MaterialContentMap["belohnung"];

export function BelohnungLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font } = ctx;
  const area = { x: MARGIN, y: 27, w: 210 - 2 * MARGIN, h: 256 };
  const cells = gridCells(2, 4, area, 5);
  return (
    <Page ctx={ctx} title={content.title} label={content.title}>
      {content.cards.slice(0, 8).map((card, i) => {
        const { x, y, w, h } = cells[i];
        const text = fitFontSize(card.text, w - 46, 3, 6, 4.2);
        const fillCircle = ctx.color ? (i % 2 === 0 ? p.softAccent : p.softPrimary) : p.softPrimary;
        return (
          <g key={i}>
            <CutRect x={x} y={y} w={w} h={h} ctx={ctx} rx={5} />
            <circle cx={r(x + 21)} cy={r(y + h / 2 - 4)} r={14} fill={fillCircle} />
            <Motif
              name={card.motif}
              x={r(x + 21 - 10.5)}
              y={r(y + h / 2 - 14.5)}
              size={21}
              color={ctx.color ? p.primary : p.ink}
              strokeWidth={1.5}
            />
            <TextLines
              lines={text.lines}
              x={x + 40}
              centerY={y + h / 2 - 9}
              fontSize={text.fontSize}
              anchor="start"
              weight={700}
              fill={p.ink}
              font={font}
              lineHeight={1.2}
            />
            <text
              x={r(x + 40)}
              y={r(y + h - 17)}
              fontSize={3.2}
              fill={p.muted}
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {t.app.material.labels.stamps}
            </text>
            {Array.from({ length: 5 }, (_, k) => (
              <circle
                key={k}
                cx={r(x + 44 + k * 9.5)}
                cy={r(y + h - 9.5)}
                r={3.8}
                fill="none"
                stroke={ctx.color ? p.primary : p.ink}
                strokeWidth={0.4}
              />
            ))}
            <Motif
              name="star"
              x={r(x + 44 + 4 * 9.5 - 2.4)}
              y={r(y + h - 9.5 - 2.4)}
              size={4.8}
              color={ctx.color ? p.accent : p.line}
              strokeWidth={1.8}
            />
          </g>
        );
      })}
      <Scissors x={area.x + area.w - 7} y={area.y - 6.5} size={5.5} ctx={ctx} />
    </Page>
  );
}
