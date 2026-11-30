import { charsFor, fitText, r } from "@/lib/material/text";
import type { MaterialContentMap } from "@/lib/material/types";
import { Page, Pic, TextLines, type Ctx } from "../shared";

type Content = MaterialContentMap["wochenplan"];

export function WochenplanLayout({ content, ctx }: { content: Content; ctx: Ctx }) {
  const { p, font, t } = ctx;
  const X = 12;
  const W = 186;
  const COL0 = 78;
  const days = t.app.material.wochenplanDays;
  const dayW = (W - COL0) / days.length;

  const intro = fitText(content.intro, charsFor(W, 4.2), 2);
  const weekY = 28 + intro.length * 5.6 + 4;
  const top = weekY + 6;
  const headerH = 10;
  const rows = content.rows.slice(0, 6);
  const bodyTop = top + headerH;
  const rowH = Math.min(36, (232 - bodyTop) / Math.max(1, rows.length));
  const bottom = bodyTop + rowH * rows.length;

  return (
    <Page ctx={ctx} title={content.title} label={content.title}>
      <TextLines lines={intro} x={X} y={28} fontSize={4.2} anchor="start" fill={p.muted} font={font} lineHeight={1.33} />
      <text x={r(X + W - 62)} y={r(weekY)} fontSize={4.2} fill={p.ink} style={{ fontFamily: font }}>
        {t.app.material.labels.week}:
      </text>
      <line x1={r(X + W - 45)} y1={r(weekY + 0.8)} x2={X + W} y2={r(weekY + 0.8)} stroke={p.ink} strokeWidth={0.35} />

      {/* Kopfzeile */}
      <rect x={X} y={r(top)} width={W} height={headerH} fill={p.softPrimary} />
      <text
        x={X + 4}
        y={r(top + 6.6)}
        fontSize={4.4}
        fontWeight={700}
        fill={p.ink}
        style={{ fontFamily: font }}
      >
        {t.app.material.wochenplanExercise}
      </text>
      {days.map((d, i) => (
        <text
          key={d}
          x={r(X + COL0 + dayW * i + dayW / 2)}
          y={r(top + 6.6)}
          fontSize={4.4}
          fontWeight={700}
          textAnchor="middle"
          fill={p.ink}
          style={{ fontFamily: font }}
        >
          {d}
        </text>
      ))}

      {/* Zeilen */}
      {rows.map((row, i) => {
        const y = bodyTop + rowH * i;
        const exercise = fitText(row.exercise, charsFor(COL0 - 25, 4.6), 2);
        const detailMax = Math.max(1, Math.min(4, Math.floor((rowH - exercise.length * 5.6 - 5) / 4.5)));
        const detail = fitText(row.detail, charsFor(COL0 - 25, 3.6), detailMax);
        const blockH = exercise.length * 5.6 + detail.length * 4.5;
        const textTop = y + (rowH - blockH) / 2 + 4;
        return (
          <g key={i}>
            {ctx.color && i % 2 === 1 ? (
              <rect x={X} y={r(y)} width={W} height={r(rowH)} fill="#FAFBF9" />
            ) : null}
            <circle cx={X + 11} cy={r(y + rowH / 2)} r={7.5} fill={ctx.color ? p.softAccent : p.softPrimary} />
            <Pic
              motif={row.motif}
              illu={row.illu}
              x={X + 11 - 5.5}
              y={y + rowH / 2 - 5.5}
              size={11}
              color={ctx.color ? p.primary : p.ink}
              strokeWidth={1.6}
              ctx={ctx}
              scale={1.9}
            />
            <TextLines
              lines={exercise}
              x={X + 22}
              y={textTop}
              fontSize={4.6}
              anchor="start"
              weight={700}
              fill={p.ink}
              font={font}
              lineHeight={1.2}
            />
            <TextLines
              lines={detail}
              x={X + 22}
              y={textTop + exercise.length * 5.6 - 0.6}
              fontSize={3.6}
              anchor="start"
              fill={p.muted}
              font={font}
              lineHeight={1.25}
            />
            {days.map((d, k) => (
              <rect
                key={d}
                x={r(X + COL0 + dayW * k + dayW / 2 - 4)}
                y={r(y + rowH / 2 - 4)}
                width={8}
                height={8}
                rx={1.6}
                fill={p.paper}
                stroke={ctx.color ? p.primary : p.ink}
                strokeWidth={0.45}
              />
            ))}
            <line x1={X} y1={r(y)} x2={X + W} y2={r(y)} stroke={p.line} strokeWidth={0.3} />
          </g>
        );
      })}

      {/* Gitter */}
      {days.map((d, k) => (
        <line
          key={d}
          x1={r(X + COL0 + dayW * k)}
          y1={r(top)}
          x2={r(X + COL0 + dayW * k)}
          y2={r(bottom)}
          stroke={p.line}
          strokeWidth={0.3}
        />
      ))}
      <rect
        x={X}
        y={r(top)}
        width={W}
        height={r(bottom - top)}
        rx={2}
        fill="none"
        stroke={p.ink}
        strokeWidth={0.5}
      />

      {/* Rückmeldung */}
      <text x={X} y={r(bottom + 14)} fontSize={4.6} fontWeight={700} fill={p.ink} style={{ fontFamily: font }}>
        {t.app.material.labels.liked}
      </text>
      {[0, 1].map((k) => (
        <line
          key={k}
          x1={X}
          y1={r(bottom + 26 + k * 11)}
          x2={X + W}
          y2={r(bottom + 26 + k * 11)}
          stroke={p.line}
          strokeWidth={0.35}
        />
      ))}
    </Page>
  );
}
