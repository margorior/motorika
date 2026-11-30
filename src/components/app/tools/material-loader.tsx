"use client";

import { useSearchParams } from "next/navigation";
import { useLang } from "@/lib/i18n/client";
import type { Locale } from "@/lib/i18n";
import { useLibrary } from "@/lib/library/use-library";
import { normalizeMaterial } from "@/lib/material/defaults";
import { isMaterialType, materialSchemas, type MaterialDoc } from "@/lib/material/types";
import { spInt, spString } from "@/lib/search-params";
import { isWorksheetFont } from "@/lib/worksheets/types";
import { ToolLoading } from "../pro-gate";
import { useSession } from "../session-provider";
import { useSavedGeneration } from "../use-saved-generation";
import { applyProfileToMaterial, MaterialTool, type MaterialState } from "./material-tool";
import { useToolSources } from "./use-tool-sources";

// Vorbelegung im Browser: ?from=<Verlauf>, ?type=, ?profil=<id|current>,
// ?src=session (Stationen/Wochenplan aus der vorgeschlagenen Stunde), ?theme=, ?age=.

/** Gespeichertes Material prüfen und layoutsicher machen (oder null). */
export function parseSavedMaterial(output: Record<string, unknown> | undefined, lang: Locale): MaterialDoc | null {
  const doc = output?.doc as { type?: unknown; content?: unknown } | undefined;
  if (!doc || !isMaterialType(doc.type)) return null;
  const content = materialSchemas[doc.type].safeParse(doc.content);
  if (!content.success) return null;
  return normalizeMaterial({ type: doc.type, content: content.data } as MaterialDoc, lang);
}

export function MaterialLoader() {
  const sp = useSearchParams();
  const lang = useLang();
  const { state } = useSession();
  const lib = useLibrary();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "material");
  const sources = useToolSources(spString(sp, "profil", 64), spString(sp, "src", 12), lang);
  if (saved.status === "loading" || sources.status === "loading" || !lib) return <ToolLoading />;

  const src: Record<string, unknown> = saved.row ? saved.row.input : {};
  const typeRaw = typeof src.type === "string" ? src.type : spString(sp, "type", 20);
  const fontRaw = typeof src.font === "string" ? src.font : spString(sp, "font", 20);
  const themeRaw = saved.row ? (typeof src.themeId === "string" ? src.themeId : "") : spString(sp, "theme", 40);
  const themeId = lib.templates.themes.some((th) => th.id === themeRaw) ? themeRaw : null;
  const domains = Array.isArray(src.domains)
    ? src.domains.filter((d): d is string => typeof d === "string" && Boolean(lib.templates.domains[d])).slice(0, 3)
    : [];

  let initial: MaterialState = {
    type: isMaterialType(typeRaw) ? typeRaw : "wuerfel",
    age: typeof src.age === "number" ? Math.min(12, Math.max(3, src.age)) : spInt(sp, "age", 3, 12, 6),
    themeId,
    domains,
    color: typeof src.color === "boolean" ? src.color : spString(sp, "color") !== "0",
    font: isWorksheetFont(fontRaw) ? fontRaw : "andika",
    seed: typeof src.seed === "number" ? src.seed : spInt(sp, "seed", 1, 1_000_000, 1),
  };
  if (!saved.row && sources.profile) {
    const fromProfile = applyProfileToMaterial(lib, initial, sources.profile.profile);
    initial = { ...fromProfile, themeId: themeId ?? fromProfile.themeId, age: sp.get("age") ? initial.age : fromProfile.age };
  }
  // Thema der vorgeschlagenen Stunde übernehmen
  if (!saved.row && sources.session && !initial.themeId) initial = { ...initial, themeId: sources.session.themeId };

  return (
    <MaterialTool
      key={`${from}-${sp.toString()}-${lang}`}
      lib={lib}
      initial={initial}
      initialDoc={saved.row ? parseSavedMaterial(saved.row.output, lang) : null}
      initialProfile={sources.profile}
      initialSession={saved.row ? null : sources.session}
      canSave={state.mode === "user"}
    />
  );
}
