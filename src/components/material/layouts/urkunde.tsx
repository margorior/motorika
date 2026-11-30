import { Motif } from "@/components/motif";
import { t } from "@/lib/i18n";
import { fitFontSize, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { Page, TextLines, type Ctx } from "../shared";

type Content = MaterialContentMap["urkunde"];

const W = 297;
const H = 210;

export function UrkundeLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font } = ctx;
  const cx = W / 2;
  const title = fitFontSize(content.title, 200, 1, 22, 12, 0.6);
  const achievement = fitFontSize(content.achievement, 210, 2, 11, 6.5);
  const text = fitFontSize(content.text, 200, achievement.lines.length > 1 ? 2 : 3, 5.4, 4);
  const frameStroke = ctx.color ? p.primary : p.ink;
  const innerStroke = ctx.color ? p.accent : p.line;
  const corners: Array<[number, number]> = [
    [27, 27],
    [W - 27, 27],
    [27, H - 27],
    [W - 27, H - 27],
  ];
  const achievementTop = 104;
  const achievementLh = achievement.fontSize * 1.15;
  const textCenter = achievementTop + achievement.lines.length * achievementLh + 9;

  return (
    <Page ctx={ctx} landscape label={`${content.title} – ${content.achievement}`}>
      {/* Rahmen */}
      <rect x={10} y={10} width={W - 20} height={H - 20} rx={6} fill="none" stroke={frameStroke} strokeWidth={1.6} />
      <rect
        x={14}
        y={14}
        width={W - 28}
        height={H - 28}
        rx={4}
        fill="none"
        stroke={innerStroke}
        strokeWidth={0.8}
        strokeDasharray={ctx.color ? undefined : "1.2 1.2"}
      />
      {corners.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={9} fill={ctx.color ? p.softAccent : p.paper} stroke={frameStroke} strokeWidth={0.6} />
          <Motif name={i % 2 === 0 ? content.motif : "star"} x={x - 5.5} y={y - 5.5} size={11} color={frameStroke} strokeWidth={1.6} />
        </g>
      ))}

      {/* Titel und Sterne */}
      <TextLines
        lines={title.lines}
        x={cx}
        y={50}
        fontSize={title.fontSize}
        weight={700}
        fill={ctx.color ? p.primary : p.ink}
        font={font}
      />
      {[-2, -1, 0, 1, 2].map((k) => {
        const s = k === 0 ? 8 : 6;
        return (
          <Motif
            key={k}
            name="star"
            x={r(cx + k * 11 - s / 2)}
            y={r(57 - s / 2 + Math.abs(k) * 0.8)}
            size={s}
            color={ctx.color ? p.accent : p.ink}
            fill={ctx.color ? p.softAccent : "none"}
            strokeWidth={1.8}
          />
        );
      })}

      {/* Name: wird handschriftlich eingetragen */}
      <text x={cx} y={75} fontSize={6} textAnchor="middle" fill={p.muted} style={{ fontFamily: font }}>
        {t.app.material.urkundeFor}
      </text>
      <line x1={cx - 70} y1={92} x2={cx + 70} y2={92} stroke={p.ink} strokeWidth={0.5} />

      <TextLines
        lines={achievement.lines}
        x={cx}
        y={achievementTop + achievement.fontSize * 0.75}
        fontSize={achievement.fontSize}
        weight={700}
        fill={ctx.color ? p.primary : p.ink}
        font={font}
        lineHeight={1.15}
      />
      <TextLines lines={text.lines} x={cx} centerY={textCenter + 4} fontSize={text.fontSize} fill={p.ink} font={font} lineHeight={1.3} />

      {/* Siegel */}
      <g>
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return (
            <circle
              key={i}
              cx={r(cx + Math.cos(a) * 14.5)}
              cy={r(172 + Math.sin(a) * 14.5)}
              r={2.6}
              fill={ctx.color ? p.accent : p.paper}
              stroke={ctx.color ? "none" : p.ink}
              strokeWidth={0.4}
            />
          );
        })}
        <circle cx={cx} cy={172} r={12.5} fill={ctx.color ? p.primary : p.paper} stroke={p.ink} strokeWidth={ctx.color ? 0 : 0.6} />
        <Motif name={content.motif} x={cx - 7.5} y={164.5} size={15} color={ctx.color ? p.onPrimary : p.ink} strokeWidth={1.6} />
      </g>

      {/* Datum und Unterschrift */}
      <line x1={44} y1={178} x2={116} y2={178} stroke={p.ink} strokeWidth={0.4} />
      <text x={80} y={184} fontSize={4} textAnchor="middle" fill={p.muted} style={{ fontFamily: font }}>
        {t.app.material.urkundeDate}
      </text>
      <line x1={W - 116} y1={178} x2={W - 44} y2={178} stroke={p.ink} strokeWidth={0.4} />
      <text x={W - 80} y={184} fontSize={4} textAnchor="middle" fill={p.muted} style={{ fontFamily: font }}>
        {t.app.material.urkundeSignature}
      </text>
    </Page>
  );
}
