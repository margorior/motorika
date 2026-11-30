"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { SessionView } from "@/components/app/session-view";
import { MaterialSavedView, ReportSavedView, WorksheetSavedView } from "@/components/app/tools/saved-views";
import { Badge } from "@/components/ui/badge";
import type { Session } from "@/lib/engine";
import { formatDate, lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { historyText } from "@/lib/i18n/modules/history";
import type { GenerationRow } from "@/lib/supabase/types";
import { GenerationActions } from "./generation-actions";
import { PrintButton } from "./print-button";
import { ToolLoading } from "./pro-gate";
import { useSession } from "./session-provider";
import { useSavedGeneration } from "./use-saved-generation";

const TOOL_HREF: Record<GenerationRow["kind"], string | null> = {
  stunde: null,
  arbeitsblatt: "/app/arbeitsblatt/",
  material: "/app/material/",
  foerderziel: null,
  diagnose: null,
  bericht: "/app/dokumentation/",
  frei: null,
};

/** Gespeicherte Stunde (Format des Motorika-Assistenten) erkennen. */
function asSession(raw: unknown): Session | null {
  const s = (raw as { session?: unknown } | null)?.session as Partial<Session> | undefined;
  if (!s || s.version !== 1 || !Array.isArray(s.phases) || typeof s.title !== "string") return null;
  return s as Session;
}

function Legacy() {
  const H = useModule(historyText);
  return <p className="rounded-[var(--radius-card)] bg-surface p-8 text-center text-muted shadow-soft">{H.legacy}</p>;
}

function Content({ g }: { g: GenerationRow }) {
  switch (g.kind) {
    case "stunde": {
      const session = asSession(g.output);
      return session ? <SessionView session={session} /> : <Legacy />;
    }
    case "arbeitsblatt":
      return <WorksheetSavedView row={g} />;
    case "material":
      return <MaterialSavedView row={g} />;
    case "bericht":
      return <ReportSavedView row={g} />;
    default:
      return <Legacy />;
  }
}

function Entry({ id }: { id: string }) {
  const t = useT();
  const lang = useLang();
  const V = t.app.verlauf;
  const router = useRouter();
  const saved = useSavedGeneration(id);
  // Lokale Änderung des Vorlagen-Status ohne Neuladen anzeigen
  const [templateOverride, setTemplateOverride] = useState<boolean | null>(null);

  if (saved.status === "loading") return <ToolLoading />;
  if (saved.status !== "ready") {
    return (
      <div className="space-y-4">
        <BackLink />
        <p className="rounded-[var(--radius-card)] bg-surface shadow-soft p-8 text-center text-muted">
          {V.notFound}
        </p>
      </div>
    );
  }

  const g = saved.row;
  const isTemplate = templateOverride ?? g.is_template;
  const toolHref = TOOL_HREF[g.kind];

  return (
    <div className="space-y-5">
      <div className="no-print">
        <BackLink />
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <Badge tone="primary">{t.app.tools[g.kind]}</Badge>
            <h1 className="mt-2 text-2xl font-extrabold">{g.title || t.app.tools[g.kind]}</h1>
            <p className="mt-1 text-sm text-muted">
              {V.created(formatDate(g.created_at, lang))} ·{" "}
              {isTemplate ? V.neverExpires : g.expires_at ? V.expires(formatDate(g.expires_at, lang)) : V.neverExpires}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {toolHref ? (
              <Link
                href={lp(lang, `${toolHref}?from=${g.id}`)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface shadow-chip px-4 text-sm font-semibold hover:text-primary hover:shadow-raised"
              >
                <ExternalLink aria-hidden className="size-4" />
                {V.openTool}
              </Link>
            ) : null}
            <PrintButton variant="primary" />
          </div>
        </div>
        <div className="mt-3">
          <GenerationActions
            id={g.id}
            isTemplate={isTemplate}
            onChanged={() => setTemplateOverride(!isTemplate)}
            onDeleted={() => router.push(lp(lang, "/app/verlauf/"))}
          />
        </div>
      </div>
      <Content g={g} />
    </div>
  );
}

function BackLink() {
  const lang = useLang();
  const t = useT();
  const V = t.app.verlauf;
  return (
    <Link href={lp(lang, "/app/verlauf/")} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:text-primary">
      <ArrowLeft aria-hidden className="size-4" />
      {V.title}
    </Link>
  );
}

export function VerlaufEntry() {
  const t = useT();
  const V = t.app.verlauf;
  const sp = useSearchParams();
  const { state } = useSession();
  const id = sp.get("id") ?? "";
  if (state.mode === "demo") {
    return (
      <div className="space-y-4">
        <BackLink />
        <p className="rounded-[var(--radius-card)] bg-surface shadow-soft p-8 text-center text-muted">
          {V.demoEmpty}
        </p>
      </div>
    );
  }
  return <Entry key={id} id={id} />;
}
