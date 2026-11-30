import type { Metadata } from "next";
import { Stethoscope } from "lucide-react";
import { RequirePro } from "@/components/app/pro-gate";
import { DiagnoseTool } from "@/components/app/tools/diagnose-tool";
import { PageHeader } from "@/components/ui/page-header";
import { diagnoseInputSchema } from "@/lib/ai/inputs";
import { diagnoseOutputSchema } from "@/lib/ai/schemas";
import { isAIConfigured } from "@/lib/env";
import { getGeneration } from "@/lib/generations";
import { t } from "@/lib/i18n";
import { spFlag, spIntOrNull, spString } from "@/lib/search-params";

export const metadata: Metadata = { title: t.app.diagnosen.title };

export default async function DiagnosenPage({ searchParams }: PageProps<"/app/diagnosen">) {
  const sp = await searchParams;
  const saved = await getGeneration(spString(sp, "from", 40), "diagnose");
  const savedInput = saved ? diagnoseInputSchema.safeParse(saved.input) : null;
  const savedOutput = saved ? diagnoseOutputSchema.safeParse(saved.output) : null;

  return (
    <RequirePro>
      <PageHeader
        icon={<Stethoscope aria-hidden className="size-5" />}
        title={t.app.diagnosen.title}
        text={t.app.diagnosen.text}
      />
      <DiagnoseTool
        initialInput={
          savedInput?.success
            ? savedInput.data
            : { diagnosis: spString(sp, "diagnosis", 120), age: spIntOrNull(sp, "age", 3, 12) }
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
