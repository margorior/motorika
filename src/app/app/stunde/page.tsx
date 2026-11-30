import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";
import { RequirePro } from "@/components/app/pro-gate";
import { StundeTool } from "@/components/app/tools/stunde-tool";
import { PageHeader } from "@/components/ui/page-header";
import type { StundeInput } from "@/lib/ai/inputs";
import { stundeInputSchema } from "@/lib/ai/inputs";
import { stundeOutputSchema } from "@/lib/ai/schemas";
import { isAIConfigured } from "@/lib/env";
import { getGeneration } from "@/lib/generations";
import { t } from "@/lib/i18n";
import { spFlag, spInt, spString } from "@/lib/search-params";

export const metadata: Metadata = { title: t.app.stunde.title };

export default async function StundePage({ searchParams }: PageProps<"/app/stunde">) {
  const sp = await searchParams;
  const saved = await getGeneration(spString(sp, "from", 40), "stunde");
  const savedInput = saved ? stundeInputSchema.safeParse(saved.input) : null;
  const savedOutput = saved ? stundeOutputSchema.safeParse(saved.output) : null;

  const setting = spString(sp, "setting") === "gruppe" ? "gruppe" : "einzel";
  const disciplineParam = spString(sp, "discipline");
  const initialInput: StundeInput = savedInput?.success
    ? savedInput.data
    : {
        age: spInt(sp, "age", 3, 12, 6),
        duration: spInt(sp, "duration", 15, 120, 45),
        setting,
        groupSize: spInt(sp, "groupSize", 2, 15, 4),
        topic: spString(sp, "topic", 200),
        goals: spString(sp, "goals", 400),
        discipline:
          disciplineParam === "ergotherapie" || disciplineParam === "beides" ? disciplineParam : "psychomotorik",
        space: spString(sp, "space", 200),
      };

  return (
    <RequirePro>
      <PageHeader
        icon={<ClipboardList aria-hidden className="size-5" />}
        title={t.app.stunde.title}
        text={t.app.stunde.text}
      />
      <StundeTool
        initialInput={initialInput}
        initialOutput={
          saved && savedOutput?.success
            ? { output: savedOutput.data, title: saved.title, generationId: saved.id }
            : null
        }
        autoStart={spFlag(sp, "auto")}
        aiEnabled={isAIConfigured()}
      />
    </RequirePro>
  );
}
