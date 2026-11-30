import type { Metadata } from "next";
import { Target } from "lucide-react";
import { RequirePro } from "@/components/app/pro-gate";
import { FoerderzielTool } from "@/components/app/tools/foerderziel-tool";
import { PageHeader } from "@/components/ui/page-header";
import { foerderzielInputSchema } from "@/lib/ai/inputs";
import { foerderzielOutputSchema } from "@/lib/ai/schemas";
import { isAIConfigured } from "@/lib/env";
import { getGeneration } from "@/lib/generations";
import { t } from "@/lib/i18n";
import { spFlag, spIntOrNull, spString } from "@/lib/search-params";

export const metadata: Metadata = { title: t.app.foerderziele.title };

export default async function FoerderzielePage({ searchParams }: PageProps<"/app/foerderziele">) {
  const sp = await searchParams;
  const saved = await getGeneration(spString(sp, "from", 40), "foerderziel");
  const savedInput = saved ? foerderzielInputSchema.safeParse(saved.input) : null;
  const savedOutput = saved ? foerderzielOutputSchema.safeParse(saved.output) : null;

  return (
    <RequirePro>
      <PageHeader
        icon={<Target aria-hidden className="size-5" />}
        title={t.app.foerderziele.title}
        text={t.app.foerderziele.text}
      />
      <FoerderzielTool
        initialInput={
          savedInput?.success
            ? savedInput.data
            : { goal: spString(sp, "goal", 200), age: spIntOrNull(sp, "age", 3, 12) }
        }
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
