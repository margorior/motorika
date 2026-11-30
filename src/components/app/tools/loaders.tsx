"use client";

import { useSearchParams } from "next/navigation";
import {
  berichtInputSchema,
  diagnoseInputSchema,
  foerderzielInputSchema,
  stundeInputSchema,
  type StundeInput,
} from "@/lib/ai/inputs";
import {
  berichtOutputSchema,
  diagnoseOutputSchema,
  foerderzielOutputSchema,
  stundeOutputSchema,
  worksheetTextSchema,
} from "@/lib/ai/schemas";
import { AI_ENABLED } from "@/lib/config";
import type { Locale } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { normalizeMaterial } from "@/lib/material/defaults";
import { isMaterialType, materialSchemas, type MaterialDoc } from "@/lib/material/types";
import { spFlag, spInt, spIntOrNull, spString } from "@/lib/search-params";
import type { GenerationRow } from "@/lib/supabase/types";
import { isWorksheetFont, isWorksheetType, type Difficulty } from "@/lib/worksheets/types";
import { ToolLoading } from "../pro-gate";
import { useSession } from "../session-provider";
import { useSavedGeneration } from "../use-saved-generation";
import { ArbeitsblattTool, type ArbeitsblattState } from "./arbeitsblatt-tool";
import { BerichtTool } from "./bericht-tool";
import { DiagnoseTool } from "./diagnose-tool";
import { FoerderzielTool } from "./foerderziel-tool";
import { MaterialTool, type MaterialState } from "./material-tool";
import { StundeTool } from "./stunde-tool";

// Jedes Werkzeug liest im Browser seine URL-Parameter (Vorbelegung aus dem
// Dashboard, ?from=<id> aus dem Verlauf) – der statische Export kennt sie nicht.

function savedOutput<T>(row: GenerationRow | null, parse: (v: unknown) => { success: boolean; data?: T }) {
  if (!row) return null;
  const p = parse(row.output);
  return p.success && p.data ? { output: p.data, title: row.title, generationId: row.id } : null;
}

export function StundeLoader() {
  const sp = useSearchParams();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "stunde");
  if (saved.status === "loading") return <ToolLoading />;

  const savedIn = saved.row ? stundeInputSchema.safeParse(saved.row.input) : null;
  const discipline = spString(sp, "discipline");
  const initialInput: StundeInput = savedIn?.success
    ? savedIn.data
    : {
        age: spInt(sp, "age", 3, 12, 6),
        duration: spInt(sp, "duration", 15, 120, 45),
        setting: spString(sp, "setting") === "gruppe" ? "gruppe" : "einzel",
        groupSize: spInt(sp, "groupSize", 2, 15, 4),
        topic: spString(sp, "topic", 200),
        goals: spString(sp, "goals", 400),
        discipline: discipline === "ergotherapie" || discipline === "beides" ? discipline : "psychomotorik",
        space: spString(sp, "space", 200),
      };
  return (
    <StundeTool
      key={`${from}-${sp.toString()}`}
      initialInput={initialInput}
      initialOutput={savedOutput(saved.row, (v) => stundeOutputSchema.safeParse(v))}
      autoStart={spFlag(sp, "auto")}
      aiEnabled={AI_ENABLED}
    />
  );
}

export function FoerderzielLoader() {
  const sp = useSearchParams();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "foerderziel");
  if (saved.status === "loading") return <ToolLoading />;
  const savedIn = saved.row ? foerderzielInputSchema.safeParse(saved.row.input) : null;
  return (
    <FoerderzielTool
      key={`${from}-${sp.toString()}`}
      initialInput={
        savedIn?.success ? savedIn.data : { goal: spString(sp, "goal", 200), age: spIntOrNull(sp, "age", 3, 12) }
      }
      initialOutput={savedOutput(saved.row, (v) => foerderzielOutputSchema.safeParse(v))}
      autoStart={spFlag(sp, "auto")}
      aiEnabled={AI_ENABLED}
    />
  );
}

export function DiagnoseLoader() {
  const sp = useSearchParams();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "diagnose");
  if (saved.status === "loading") return <ToolLoading />;
  const savedIn = saved.row ? diagnoseInputSchema.safeParse(saved.row.input) : null;
  return (
    <DiagnoseTool
      key={`${from}-${sp.toString()}`}
      initialInput={
        savedIn?.success
          ? savedIn.data
          : { diagnosis: spString(sp, "diagnosis", 120), age: spIntOrNull(sp, "age", 3, 12) }
      }
      initialOutput={savedOutput(saved.row, (v) => diagnoseOutputSchema.safeParse(v))}
      autoStart={spFlag(sp, "auto")}
      aiEnabled={AI_ENABLED}
    />
  );
}

export function BerichtLoader() {
  const sp = useSearchParams();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "bericht");
  if (saved.status === "loading") return <ToolLoading />;
  const savedIn = saved.row ? berichtInputSchema.safeParse(saved.row.input) : null;
  return (
    <BerichtTool
      key={`${from}-${sp.toString()}`}
      initialInput={
        savedIn?.success
          ? savedIn.data
          : { kuerzel: "", age: spInt(sp, "age", 3, 14, 6), reportType: "beobachtung", period: "", notes: "" }
      }
      initialOutput={savedOutput(saved.row, (v) => berichtOutputSchema.safeParse(v))}
      aiEnabled={AI_ENABLED}
    />
  );
}

function toDifficulty(n: number): Difficulty {
  return n <= 1 ? 1 : n >= 3 ? 3 : 2;
}

export function ArbeitsblattLoader() {
  const sp = useSearchParams();
  const { state } = useSession();
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "arbeitsblatt");
  if (saved.status === "loading") return <ToolLoading />;

  const src: Record<string, unknown> = saved.row ? saved.row.input : {};
  const pick = (key: string) => (typeof src[key] === "string" ? (src[key] as string) : spString(sp, key));
  const pickNum = (key: string, min: number, max: number, fallback: number) =>
    typeof src[key] === "number" ? Math.min(max, Math.max(min, src[key] as number)) : spInt(sp, key, min, max, fallback);
  const typeRaw = pick("type");
  const fontRaw = pick("font");
  const initial: ArbeitsblattState = {
    type: isWorksheetType(typeRaw) ? typeRaw : "schwung",
    age: pickNum("age", 3, 10, 6),
    topic: pick("topic").slice(0, 80),
    goal: pick("goal").slice(0, 160),
    difficulty: toDifficulty(pickNum("difficulty", 1, 3, 1)),
    color: typeof src.color === "boolean" ? src.color : spString(sp, "color") !== "0",
    writingLines: typeof src.writingLines === "boolean" ? src.writingLines : spString(sp, "lines") === "1",
    font: isWorksheetFont(fontRaw) ? fontRaw : "andika",
    seed: pickNum("seed", 1, 1_000_000, 1),
  };
  const savedText = saved.row
    ? worksheetTextSchema.safeParse((saved.row.output as { text?: unknown }).text)
    : null;

  return (
    <ArbeitsblattTool
      key={`${from}-${sp.toString()}`}
      initial={initial}
      initialText={savedText?.success ? savedText.data : null}
      autoStart={spFlag(sp, "auto")}
      aiEnabled={AI_ENABLED}
      canSave={state.mode === "user"}
    />
  );
}

function parseSavedDoc(output: Record<string, unknown> | undefined, lang: Locale): MaterialDoc | null {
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
  const from = spString(sp, "from", 40);
  const saved = useSavedGeneration(from, "material");
  if (saved.status === "loading") return <ToolLoading />;

  const src: Record<string, unknown> = saved.row ? saved.row.input : {};
  const pick = (key: string) => (typeof src[key] === "string" ? (src[key] as string) : spString(sp, key));
  const typeRaw = pick("type");
  const fontRaw = pick("font");
  const initial: MaterialState = {
    type: isMaterialType(typeRaw) ? typeRaw : "wuerfel",
    topic: pick("topic").slice(0, 80),
    age: typeof src.age === "number" ? src.age : spInt(sp, "age", 3, 12, 6),
    goal: pick("goal").slice(0, 160),
    color: typeof src.color === "boolean" ? src.color : spString(sp, "color") !== "0",
    font: isWorksheetFont(fontRaw) ? fontRaw : "andika",
  };

  return (
    <MaterialTool
      key={`${from}-${sp.toString()}`}
      initial={initial}
      initialDoc={saved.row ? parseSavedDoc(saved.row.output, lang) : null}
      autoStart={spFlag(sp, "auto")}
      aiEnabled={AI_ENABLED}
      canSave={state.mode === "user"}
    />
  );
}
