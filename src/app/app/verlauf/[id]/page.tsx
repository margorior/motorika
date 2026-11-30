import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { GenerationActions } from "@/components/app/generation-actions";
import { PrintButton } from "@/components/app/print-button";
import { MaterialSheets } from "@/components/material/material-sheets";
import { BerichtView } from "@/components/results/bericht-view";
import { DiagnoseView } from "@/components/results/diagnose-view";
import { FoerderzielView } from "@/components/results/foerderziel-view";
import { FreiView } from "@/components/results/frei-view";
import { StundeView } from "@/components/results/stunde-view";
import { WorksheetSheet } from "@/components/worksheet/worksheet-sheet";
import { Badge } from "@/components/ui/badge";
import {
  berichtOutputSchema,
  diagnoseOutputSchema,
  foerderzielOutputSchema,
  freiOutputSchema,
  stundeOutputSchema,
  worksheetTextSchema,
} from "@/lib/ai/schemas";
import { getGeneration } from "@/lib/generations";
import { formatDate, t } from "@/lib/i18n";
import { normalizeMaterial } from "@/lib/material/defaults";
import { isMaterialType, materialSchemas, type MaterialDoc } from "@/lib/material/types";
import type { GenerationRow } from "@/lib/supabase/types";
import {
  isWorksheetFont,
  isWorksheetType,
  type Difficulty,
  type WorksheetOptions,
} from "@/lib/worksheets/types";

export const metadata: Metadata = { title: t.app.verlauf.title };

const V = t.app.verlauf;

const TOOL_HREF: Record<GenerationRow["kind"], string | null> = {
  stunde: "/app/stunde",
  arbeitsblatt: "/app/arbeitsblatt",
  material: "/app/material",
  foerderziel: "/app/foerderziele",
  diagnose: "/app/diagnosen",
  bericht: "/app/dokumentation",
  frei: null,
};

function worksheetOptions(raw: unknown): WorksheetOptions | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  if (!isWorksheetType(o.type)) return null;
  const diff = Number(o.difficulty);
  return {
    type: o.type,
    age: typeof o.age === "number" ? o.age : 6,
    difficulty: (diff === 1 || diff === 2 || diff === 3 ? diff : 1) as Difficulty,
    color: o.color !== false,
    writingLines: o.writingLines === true,
    font: isWorksheetFont(o.font) ? o.font : "andika",
    seed: typeof o.seed === "number" ? o.seed : 1,
  };
}

function materialDoc(raw: unknown): MaterialDoc | null {
  const doc = raw as { type?: unknown; content?: unknown } | undefined;
  if (!doc || !isMaterialType(doc.type)) return null;
  const parsed = materialSchemas[doc.type].safeParse(doc.content);
  if (!parsed.success) return null;
  return normalizeMaterial({ type: doc.type, content: parsed.data } as MaterialDoc);
}

function Content({ g }: { g: GenerationRow }) {
  const out = g.output;
  switch (g.kind) {
    case "stunde": {
      const p = stundeOutputSchema.safeParse(out);
      return p.success ? <StundeView data={p.data} /> : null;
    }
    case "foerderziel": {
      const p = foerderzielOutputSchema.safeParse(out);
      return p.success ? <FoerderzielView data={p.data} /> : null;
    }
    case "diagnose": {
      const p = diagnoseOutputSchema.safeParse(out);
      return p.success ? <DiagnoseView data={p.data} /> : null;
    }
    case "bericht": {
      const p = berichtOutputSchema.safeParse(out);
      return p.success ? <BerichtView data={p.data} /> : null;
    }
    case "frei": {
      const p = freiOutputSchema.safeParse(out);
      return p.success ? <FreiView data={p.data} /> : null;
    }
    case "arbeitsblatt": {
      const text = worksheetTextSchema.safeParse(out.text);
      const options = worksheetOptions(out.options);
      if (!text.success || !options) return null;
      return (
        <div className="mx-auto w-full max-w-[720px]">
          <WorksheetSheet options={options} text={text.data} />
        </div>
      );
    }
    case "material": {
      const doc = materialDoc(out.doc);
      const opts = out.options as { color?: unknown; font?: unknown } | undefined;
      if (!doc) return null;
      return (
        <div className="mx-auto w-full max-w-[720px]">
          <MaterialSheets
            doc={doc}
            options={{
              color: opts?.color !== false,
              font: isWorksheetFont(opts?.font) ? opts.font : "andika",
            }}
          />
        </div>
      );
    }
  }
}

export default async function VerlaufDetailPage({ params }: PageProps<"/app/verlauf/[id]">) {
  const { id } = await params;
  const g = await getGeneration(id);
  if (!g) notFound();

  const toolHref = TOOL_HREF[g.kind];
  const content = <Content g={g} />;

  return (
    <div className="space-y-5">
      <div className="no-print">
        <Link
          href="/app/verlauf"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:text-primary"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {V.title}
        </Link>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <Badge tone="primary">{t.app.tools[g.kind]}</Badge>
            <h1 className="mt-2 text-2xl font-bold">{g.title || t.app.tools[g.kind]}</h1>
            <p className="mt-1 text-sm text-muted">
              {V.created(formatDate(g.created_at))} ·{" "}
              {g.expires_at ? V.expires(formatDate(g.expires_at)) : V.neverExpires}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {toolHref ? (
              <Link
                href={`${toolHref}?from=${g.id}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold hover:border-primary hover:text-primary"
              >
                <ExternalLink aria-hidden className="size-4" />
                {V.openTool}
              </Link>
            ) : null}
            <PrintButton variant="primary" />
          </div>
        </div>
        <div className="mt-3">
          <GenerationActions id={g.id} isTemplate={g.is_template} redirectAfterDelete="/app/verlauf" />
        </div>
      </div>
      {content}
    </div>
  );
}
