"use client";

import { useSearchParams } from "next/navigation";
import { useLang } from "@/lib/i18n/client";
import { useLibrary } from "@/lib/library/use-library";
import { spInt, spString } from "@/lib/search-params";
import { worksheetTextSchema } from "@/lib/worksheets/text-schema";
import { isWorksheetFont, isWorksheetType, type Difficulty } from "@/lib/worksheets/types";
import { ToolLoading } from "../pro-gate";
import { useSession } from "../session-provider";
import { useSavedGeneration } from "../use-saved-generation";
import { applyProfileToWorksheet, ArbeitsblattTool, type ArbeitsblattState } from "./arbeitsblatt-tool";
import { useToolSources } from "./use-tool-sources";

// Liest im Browser die Vorbelegung: ?from=<Verlauf>, ?profil=<id|current>,
// ?type=, ?theme=, ?age= (der statische Export kennt keine Parameter).

function toDifficulty(n: number): Difficulty {
  return n <= 1 ? 1 : n >= 3 ? 3 : 2;
}

export function ArbeitsblattLoader() {
  const sp = useSearchParams();
  const lang = useLang();
  const { state } = useSession();
  const lib = useLibrary();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "arbeitsblatt");
  const sources = useToolSources(spString(sp, "profil", 64), spString(sp, "src", 12), lang);
  if (saved.status === "loading" || sources.status === "loading" || !lib) return <ToolLoading />;

  const src: Record<string, unknown> = saved.row ? saved.row.input : {};
  const str = (key: string) => (typeof src[key] === "string" ? (src[key] as string) : spString(sp, key, 40));
  const num = (key: string, min: number, max: number, fallback: number) =>
    typeof src[key] === "number" ? Math.min(max, Math.max(min, src[key] as number)) : spInt(sp, key, min, max, fallback);
  const typeRaw = str("type");
  const fontRaw = str("font");
  const themeRaw = saved.row ? (typeof src.themeId === "string" ? src.themeId : "") : spString(sp, "theme", 40);
  const themeId = lib.templates.themes.some((th) => th.id === themeRaw) ? themeRaw : null;

  let initial: ArbeitsblattState = {
    type: isWorksheetType(typeRaw) ? typeRaw : "schwung",
    age: num("age", 3, 10, 6),
    themeId,
    difficulty: toDifficulty(num("difficulty", 1, 3, 1)),
    color: typeof src.color === "boolean" ? src.color : spString(sp, "color") !== "0",
    writingLines: typeof src.writingLines === "boolean" ? src.writingLines : spString(sp, "lines") === "1",
    font: isWorksheetFont(fontRaw) ? fontRaw : "andika",
    seed: num("seed", 1, 1_000_000, 1),
  };
  // Profil vorbelegen; ausdrückliche URL-Angaben (type, theme, age) haben Vorrang.
  if (!saved.row && sources.profile) {
    const fromProfile = applyProfileToWorksheet(lib, initial, sources.profile.profile);
    initial = {
      ...fromProfile,
      type: isWorksheetType(typeRaw) ? typeRaw : fromProfile.type,
      themeId: themeId ?? fromProfile.themeId,
      age: sp.get("age") ? initial.age : fromProfile.age,
    };
  }
  const savedText = saved.row ? worksheetTextSchema.safeParse((saved.row.output as { text?: unknown }).text) : null;

  return (
    <ArbeitsblattTool
      key={`${from}-${sp.toString()}-${lang}`}
      lib={lib}
      initial={initial}
      initialText={savedText?.success ? savedText.data : null}
      initialProfile={sources.profile}
      canSave={state.mode === "user"}
    />
  );
}
