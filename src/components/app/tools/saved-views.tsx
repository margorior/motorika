"use client";

import type { ReactNode } from "react";
import { MaterialSheets } from "@/components/material/material-sheets";
import { ReportDocument } from "@/components/results/bericht-view";
import { WorksheetSheet } from "@/components/worksheet/worksheet-sheet";
import { formatDate } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import type { GenerationRow } from "@/lib/supabase/types";
import { worksheetTextSchema } from "@/lib/worksheets/text-schema";
import { isWorksheetFont, isWorksheetType, type Difficulty, type WorksheetOptions } from "@/lib/worksheets/types";
import { parseSavedMaterial } from "./material-loader";

// Druckfertige Ansicht gespeicherter Ergebnisse (für den Verlauf).
// Liefert null, wenn der gespeicherte Inhalt nicht (mehr) gültig ist.

function num(v: unknown, min: number, max: number, fallback: number): number {
  return typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : fallback;
}

export function WorksheetSavedView({ row }: { row: GenerationRow }): ReactNode {
  const lang = useLang();
  const out = row.output as { text?: unknown; options?: Record<string, unknown> };
  const text = worksheetTextSchema.safeParse(out.text);
  const o = out.options ?? {};
  if (!text.success || !isWorksheetType(o.type)) return null;
  const options: WorksheetOptions = {
    type: o.type,
    age: num(o.age, 3, 10, 6),
    difficulty: num(o.difficulty, 1, 3, 1) as Difficulty,
    color: o.color !== false,
    writingLines: o.writingLines === true,
    font: isWorksheetFont(o.font) ? o.font : "andika",
    seed: num(o.seed, 1, 1_000_000, 1),
  };
  return (
    <div className="mx-auto w-full max-w-[720px]">
      <WorksheetSheet options={options} text={text.data} lang={lang} />
    </div>
  );
}

export function MaterialSavedView({ row }: { row: GenerationRow }): ReactNode {
  const lang = useLang();
  const doc = parseSavedMaterial(row.output, lang);
  if (!doc) return null;
  const o = (row.output.options ?? {}) as Record<string, unknown>;
  const options = { color: o.color !== false, font: isWorksheetFont(o.font) ? o.font : ("andika" as const) };
  return (
    <div className="mx-auto w-full max-w-[720px]">
      <MaterialSheets doc={doc} options={options} lang={lang} />
    </div>
  );
}

export function ReportSavedView({ row }: { row: GenerationRow }): ReactNode {
  const lang = useLang();
  const text = row.output.text;
  if (typeof text !== "string" || !text.trim()) return null;
  const title = typeof row.output.title === "string" && row.output.title ? row.output.title : row.title;
  return <ReportDocument title={title} meta={formatDate(row.created_at, lang)} text={text} />;
}
