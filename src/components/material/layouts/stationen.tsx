import { Motif } from "@/components/motif";
import { t } from "@/lib/i18n";
import { charsFor, fitFontSize, fitText, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { CutRect, MARGIN, Page, Scissors, TextLines, chunk, gridCells, type Ctx } from "../shared";

type Content = MaterialContentMap["stationen"];
type Station = Content["stations"][number];

function StationCard({
  station,
  index,
  cell,
  ctx,
}: {
  station: Station;
  index: number;
  cell: { x: number; y: number; w: number; h: number };
  ctx: Ctx;
}) {
  const { p, font } = ctx;
  const { x, y, w, h } = cell;
  const title = fitFontSize(station.title, w - 34, 2, 6.2, 4.4);
  const instruction = fitFontSize(station.instruction, w - 14, 6, 4.6, 3.6);
  const matSize = 3.8;
  const material = fitText(station.material, charsFor(w - 14, matSize), 2);
  return (
    <g>
      <CutRect x={x} y={y} w={w} h={h} ctx={ctx} rx={4} />
      <circle cx={r(x + 15)} cy={r(y + 15)} r={9.5} fill={p.primary} />
      <text
        x={r(x + 15)}
        y={r(y + 19)}
        fontSize={11}
        fontWeight={700}
        textAnchor="middle"
        fill={p.onPrimary}
        style={{ fontFamily: font }}
      >
        {index + 1}
      </text>
      <text
        x={r(x + 28)}
        y={r(y + 10.5)}
        fontSize={3.6}
        fontWeight={700}
        fill={p.muted}
        letterSpacing={0.4}
        style={{ fontFamily: "var(--font-sans)" }}
      >
        {t.app.material.station.toUpperCase()} {index + 1}
      </text>
      <TextLines
        lines={title.lines}
        x={x + 28}
        y={y + 17.5}
        fontSize={title.fontSize}
        anchor="start"
        weight={700}
        fill={p.ink}
        font={font}
        lineHeight={1.15}
      />
      <circle cx={r(x + w / 2)} cy={r(y + 46)} r={14} fill={ctx.color ? p.softAccent : p.softPrimary} />
      <Motif
        name={station.motif}
        x={r(x + w / 2 - 10)}
        y={r(y + 36)}
        size={20}
        color={ctx.color ? p.primary : p.ink}
        strokeWidth={1.5}
      />
      <TextLines
        lines={instruction.lines}
        x={x + 7}
        y={y + 70}
        fontSize={instruction.fontSize}
        anchor="start"
        fill={p.ink}
        font={font}
        lineHeight={1.3}
      />
      <line x1={r(x + 7)} y1={r(y + h - 21)} x2={r(x + w - 7)} y2={r(y + h - 21)} stroke={p.line} strokeWidth={0.3} />
      <text
        x={r(x + 7)}
        y={r(y + h - 15.5)}
        fontSize={matSize}
        fontWeight={700}
        fill={p.ink}
        style={{ fontFamily: font }}
      >
        {t.app.material.labels.materialLabel}:
      </text>
      <TextLines
        lines={material}
        x={x + 7}
        y={y + h - 10.5}
        fontSize={matSize}
        anchor="start"
        fill={p.muted}
        font={font}
        lineHeight={1.25}
      />
    </g>
  );
}

export function StationenLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const pages = chunk(content.stations, 4);
  const area = { x: MARGIN, y: 27, w: 210 - 2 * MARGIN, h: 256 };
  const cells = gridCells(2, 2, area, 5);
  return (
    <>
      {pages.map((stations, pi) => (
        <Page key={pi} ctx={ctx} title={content.title} label={`${content.title} ${pi + 1}`}>
          {stations.map((s, i) => (
            <StationCard key={i} station={s} index={pi * 4 + i} cell={cells[i]} ctx={ctx} />
          ))}
          <Scissors x={area.x + area.w - 7} y={area.y - 6.5} size={5.5} ctx={ctx} />
        </Page>
      ))}
    </>
  );
}
