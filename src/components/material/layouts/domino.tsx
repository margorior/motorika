import { fitFontSize, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { CutRect, Page, Pic, Scissors, TextLines, type Ctx } from "../shared";

type Content = MaterialContentMap["domino"];

/**
 * Geschlossene Dominokette: Stein i zeigt links das Wort von Element i und
 * rechts das Bild von Element i+1 (der letzte Stein verweist auf das erste).
 */
export function DominoLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font } = ctx;
  const items = content.items.slice(0, 12);
  const n = items.length;
  const rows = Math.ceil(n / 2);
  const gapY = 5;
  const gapX = 10;
  const tileH = Math.min(40, (250 - (rows - 1) * gapY) / Math.max(1, rows));
  const tileW = tileH * 2;
  const x0 = (210 - (2 * tileW + gapX)) / 2;
  const y0 = 30;
  const stroke = ctx.color ? p.primary : p.ink;

  return (
    <Page ctx={ctx} title={content.title} label={content.title}>
      {items.map((item, i) => {
        const next = items[(i + 1) % n];
        const x = x0 + (i % 2) * (tileW + gapX);
        const y = y0 + Math.floor(i / 2) * (tileH + gapY);
        const word = fitFontSize(item.word, tileH - 7, 3, 6, 3.6);
        const ms = tileH * 0.58;
        return (
          <g key={i}>
            <CutRect x={x} y={y} w={tileW} h={tileH} ctx={ctx} rx={3.5} />
            <rect
              x={r(x + 1.8)}
              y={r(y + 1.8)}
              width={r(tileW - 3.6)}
              height={r(tileH - 3.6)}
              rx={2.5}
              fill={p.paper}
              stroke={stroke}
              strokeWidth={0.5}
            />
            <line
              x1={r(x + tileH)}
              y1={r(y + 5)}
              x2={r(x + tileH)}
              y2={r(y + tileH - 5)}
              stroke={stroke}
              strokeWidth={0.5}
            />
            <TextLines
              lines={word.lines}
              x={x + tileH / 2}
              centerY={y + tileH / 2}
              fontSize={word.fontSize}
              weight={700}
              fill={p.ink}
              font={font}
              lineHeight={1.15}
            />
            <circle
              cx={r(x + tileH * 1.5)}
              cy={r(y + tileH / 2)}
              r={r(tileH * 0.38)}
              fill={ctx.color ? p.softAccent : p.paper}
            />
            <Pic
              motif={next.motif}
              illu={next.illu}
              x={x + tileH * 1.5 - ms / 2}
              y={y + tileH / 2 - ms / 2}
              size={r(ms)}
              color={stroke}
              strokeWidth={1.5}
              ctx={ctx}
              scale={1.55}
            />
          </g>
        );
      })}
      <Scissors x={x0 + 2 * tileW + gapX - 6} y={y0 - 6.5} size={5.5} ctx={ctx} />
    </Page>
  );
}
