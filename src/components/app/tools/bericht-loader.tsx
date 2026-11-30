"use client";

import { useSearchParams } from "next/navigation";
import type { ReportEntry } from "@/lib/engine";
import { useLang } from "@/lib/i18n/client";
import type { Library } from "@/lib/library/types";
import { useLibrary } from "@/lib/library/use-library";
import { isValidKuerzel } from "@/lib/privacy/pii";
import { spString } from "@/lib/search-params";
import { ToolLoading } from "../pro-gate";
import { useSession } from "../session-provider";
import { useSavedGeneration } from "../use-saved-generation";
import { applyProfileToReport, BerichtTool, MAX_REPORT_DOMAINS, type ReportState } from "./bericht-tool";
import { useToolSources } from "./use-tool-sources";

// Vorbelegung im Browser: ?from=<Verlauf> oder ?profil=<id|current>.

const LEVELS = ["erreicht", "teilweise", "noch_nicht"] as const;
const EVOLUTIONS = ["verbessert", "stabil", "rueckschritt"] as const;

/** Gespeicherte Bereiche tolerant einlesen (unbekannte Domänen verwerfen). */
function parseEntries(v: unknown, lib: Library): ReportEntry[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((e): e is Record<string, unknown> => Boolean(e) && typeof e === "object")
    .filter((e) => typeof e.domain === "string" && Boolean(lib.templates.domains[e.domain as string]))
    .slice(0, MAX_REPORT_DOMAINS)
    .map((e) => ({
      domain: e.domain as string,
      level: LEVELS.find((l) => l === e.level) ?? "teilweise",
      evolution: EVOLUTIONS.find((l) => l === e.evolution) ?? null,
      note: typeof e.note === "string" ? e.note.slice(0, 200) : "",
    }));
}

export function BerichtLoader() {
  const sp = useSearchParams();
  const lang = useLang();
  const { state } = useSession();
  const lib = useLibrary();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "bericht");
  const sources = useToolSources(spString(sp, "profil", 64), "", lang);
  if (saved.status === "loading" || sources.status === "loading" || !lib) return <ToolLoading />;

  const input: Record<string, unknown> = saved.row ? saved.row.input : {};
  const output: Record<string, unknown> = saved.row ? saved.row.output : {};
  const kuerzel = typeof input.kuerzel === "string" && isValidKuerzel(input.kuerzel) ? input.kuerzel : "";
  let initial: ReportState = {
    kuerzel,
    audience: input.audience === "eltern" ? "eltern" : "team",
    entries: parseEntries(input.entries, lib),
    seed: typeof input.seed === "number" ? input.seed : 1,
  };
  if (!saved.row && sources.profile) initial = applyProfileToReport(initial, sources.profile.profile);

  return (
    <BerichtTool
      key={`${from}-${sp.toString()}-${lang}`}
      lib={lib}
      initial={initial}
      initialText={typeof output.text === "string" ? output.text : null}
      initialProfile={sources.profile}
      canSave={state.mode === "user"}
    />
  );
}
