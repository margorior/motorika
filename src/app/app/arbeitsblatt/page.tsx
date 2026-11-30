import type { Metadata } from "next";
import { PenLine } from "lucide-react";
import { RequirePro } from "@/components/app/pro-gate";
import { ArbeitsblattTool, type ArbeitsblattState } from "@/components/app/tools/arbeitsblatt-tool";
import { PageHeader } from "@/components/ui/page-header";
import { worksheetTextSchema } from "@/lib/ai/schemas";
import { getAppContext } from "@/lib/auth";
import { isAIConfigured } from "@/lib/env";
import { getGeneration } from "@/lib/generations";
import { t } from "@/lib/i18n";
import { spFlag, spInt, spString } from "@/lib/search-params";
import { isWorksheetFont, isWorksheetType, type Difficulty } from "@/lib/worksheets/types";

export const metadata: Metadata = { title: t.app.arbeitsblatt.title };

function toDifficulty(n: number): Difficulty {
  return n <= 1 ? 1 : n >= 3 ? 3 : 2;
}

export default async function ArbeitsblattPage({ searchParams }: PageProps<"/app/arbeitsblatt">) {
  const sp = await searchParams;
  const ctx = await getAppContext();
  const saved = await getGeneration(spString(sp, "from", 40), "arbeitsblatt");

  const src: Record<string, unknown> = saved ? saved.input : {};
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

  const savedText = saved ? worksheetTextSchema.safeParse((saved.output as { text?: unknown }).text) : null;

  return (
    <RequirePro>
      <PageHeader
        icon={<PenLine aria-hidden className="size-5" />}
        title={t.app.arbeitsblatt.title}
        text={t.app.arbeitsblatt.text}
      />
      <ArbeitsblattTool
        initial={initial}
        initialText={savedText?.success ? savedText.data : null}
        autoStart={spFlag(sp, "auto")}
        aiEnabled={isAIConfigured()}
        canSave={ctx.mode === "user"}
      />
    </RequirePro>
  );
}
