import { Motif } from "@/components/motif";
import { getDictionary, type Locale } from "@/lib/i18n";
import { fontFamilyFor, makePalette, renderEngine } from "@/lib/worksheets/engines";
import { createRng, hashSeed } from "@/lib/worksheets/rng";
import { wrapText } from "@/lib/worksheets/text";
import type { WorksheetOptions, WorksheetText } from "@/lib/worksheets/types";

// A4-Arbeitsblatt als SVG (viewBox in mm). Rein deterministisch: kann auf
// Server und Client gerendert werden und druckt exakt in A4.

const W = 210;
const H = 297;
const M = 12;
const CONTENT_BOTTOM = 273;
const UI_FONT = "var(--font-sans)";

export function WorksheetSheet({
  options,
  text,
  lang = "de",
}: {
  options: WorksheetOptions;
  text: WorksheetText;
  lang?: Locale;
}) {
  const t = getDictionary(lang);
  const palette = makePalette(options.color);
  const fontFamily = fontFamilyFor(options.font);
  const rng = createRng(hashSeed(options.seed, options.type, options.difficulty));

  // Titel (rechts oben steht das Motiv → Breite ~160 mm)
  const titleWidth = W - 2 * M - 26;
  let titleSize = 9.5;
  let titleLines = wrapText(text.title, titleWidth / (titleSize * 0.56), 1);
  if (text.title.length > titleWidth / (titleSize * 0.56)) {
    titleSize = 7.6;
    titleLines = wrapText(text.title, titleWidth / (titleSize * 0.56), 2);
  }
  const titleY0 = titleSize > 8 ? 36 : 33.5;
  const titleLineH = titleSize * 1.15;
  const titleLastY = titleY0 + (titleLines.length - 1) * titleLineH;

  // Arbeitsauftrag
  const instrSize = 4.6;
  const instrLineH = 6.2;
  const instrLines = wrapText(text.instruction, titleWidth / (instrSize * 0.53), 3);
  const instrY0 = titleLastY + 10.5;
  const instrLastY = instrY0 + (instrLines.length - 1) * instrLineH;

  const contentTop = Math.max(52, instrLastY + 7);
  const area = { x: M, y: contentTop, w: W - 2 * M, h: CONTENT_BOTTOM - contentTop };

  // Fußzeile
  const tipLines = wrapText(`${t.app.arbeitsblatt.therapistTip}: ${text.tip}`, 150 / (2.9 * 0.5), 2);

  return (
    <div className="a4-sheet">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={text.title}
      >
        <rect x={0} y={0} width={W} height={H} fill="#FFFFFF" />

        {/* Kopfzeile: Name / Datum */}
        <g style={{ fontFamily }} fontSize={3.6} fill={palette.muted}>
          <text x={M} y={19}>
            {t.app.arbeitsblatt.namePlaceholder}
          </text>
          <text x={126} y={19}>
            {t.app.arbeitsblatt.dateLabel}
          </text>
        </g>
        <path
          d={`M${M + 13} 19.6H118M140 19.6H${W - M}`}
          stroke={palette.guide}
          strokeWidth={0.4}
          fill="none"
        />

        {/* Titel */}
        <text
          x={M}
          y={titleY0}
          fontSize={titleSize}
          fontWeight={700}
          fill={palette.ink}
          style={{ fontFamily }}
        >
          {titleLines.map((line, i) => (
            <tspan key={i} x={M} dy={i === 0 ? 0 : titleLineH}>
              {line}
            </tspan>
          ))}
        </text>
        {palette.color ? (
          <rect x={M} y={titleLastY + 3} width={16} height={1.3} rx={0.65} fill={palette.accent} />
        ) : null}

        {/* Themen-Motiv */}
        <Motif
          name={text.motif}
          x={W - M - 22}
          y={23}
          size={22}
          color={palette.color ? palette.primary : palette.ink}
          fill={palette.color ? palette.softAccent : "none"}
          strokeWidth={1.4}
        />

        {/* Arbeitsauftrag */}
        <text x={M} y={instrY0} fontSize={instrSize} fill={palette.ink} style={{ fontFamily }}>
          {instrLines.map((line, i) => (
            <tspan key={i} x={M} dy={i === 0 ? 0 : instrLineH}>
              {line}
            </tspan>
          ))}
        </text>

        {/* Inhalt */}
        {renderEngine({ area, options, rng, palette, fontFamily, motif: text.motif })}

        {/* Fußzeile */}
        <path d={`M${M} 277H${W - M}`} stroke={palette.guide} strokeWidth={0.4} />
        <text x={M} y={282.5} fontSize={2.9} fill={palette.muted} style={{ fontFamily: UI_FONT }}>
          {tipLines.map((line, i) => (
            <tspan key={i} x={M} dy={i === 0 ? 0 : 3.8}>
              {line}
            </tspan>
          ))}
        </text>
        <text
          x={W - M}
          y={290}
          fontSize={2.8}
          textAnchor="end"
          fill={palette.muted}
          style={{ fontFamily: UI_FONT }}
        >
          {t.print.footer}
        </text>
      </svg>
    </div>
  );
}
