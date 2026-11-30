import type { Metadata } from "next";
import { Dices } from "lucide-react";
import { RequirePro } from "@/components/app/pro-gate";
import { MaterialTool, type MaterialState } from "@/components/app/tools/material-tool";
import { PageHeader } from "@/components/ui/page-header";
import { getAppContext } from "@/lib/auth";
import { isAIConfigured } from "@/lib/env";
import { getGeneration } from "@/lib/generations";
import { t } from "@/lib/i18n";
import { normalizeMaterial } from "@/lib/material/defaults";
import { isMaterialType, materialSchemas, type MaterialDoc } from "@/lib/material/types";
import { spFlag, spInt, spString } from "@/lib/search-params";
import { isWorksheetFont } from "@/lib/worksheets/types";

export const metadata: Metadata = { title: t.app.material.title };

function parseSavedDoc(output: Record<string, unknown> | undefined): MaterialDoc | null {
  const doc = output?.doc as { type?: unknown; content?: unknown } | undefined;
  if (!doc || !isMaterialType(doc.type)) return null;
  const content = materialSchemas[doc.type].safeParse(doc.content);
  if (!content.success) return null;
  return normalizeMaterial({ type: doc.type, content: content.data } as MaterialDoc);
}

export default async function MaterialPage({ searchParams }: PageProps<"/app/material">) {
  const sp = await searchParams;
  const ctx = await getAppContext();
  const saved = await getGeneration(spString(sp, "from", 40), "material");
  const src: Record<string, unknown> = saved ? saved.input : {};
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
    <RequirePro>
      <PageHeader
        icon={<Dices aria-hidden className="size-5" />}
        title={t.app.material.title}
        text={t.app.material.text}
      />
      <MaterialTool
        initial={initial}
        initialDoc={saved ? parseSavedDoc(saved.output) : null}
        autoStart={spFlag(sp, "auto")}
        aiEnabled={isAIConfigured()}
        canSave={ctx.mode === "user"}
      />
    </RequirePro>
  );
}
