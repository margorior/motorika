import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { RequirePro } from "@/components/app/pro-gate";
import { BerichtTool } from "@/components/app/tools/bericht-tool";
import { PageHeader } from "@/components/ui/page-header";
import { berichtInputSchema } from "@/lib/ai/inputs";
import { berichtOutputSchema } from "@/lib/ai/schemas";
import { isAIConfigured } from "@/lib/env";
import { getGeneration } from "@/lib/generations";
import { t } from "@/lib/i18n";
import { spInt, spString } from "@/lib/search-params";

export const metadata: Metadata = { title: t.app.dokumentation.title };

export default async function DokumentationPage({ searchParams }: PageProps<"/app/dokumentation">) {
  const sp = await searchParams;
  const saved = await getGeneration(spString(sp, "from", 40), "bericht");
  const savedInput = saved ? berichtInputSchema.safeParse(saved.input) : null;
  const savedOutput = saved ? berichtOutputSchema.safeParse(saved.output) : null;

  return (
    <RequirePro>
      <PageHeader
        icon={<FileText aria-hidden className="size-5" />}
        title={t.app.dokumentation.title}
        text={t.app.dokumentation.text}
      />
      <BerichtTool
        initialInput={
          savedInput?.success
            ? savedInput.data
            : {
                kuerzel: "",
                age: spInt(sp, "age", 3, 14, 6),
                reportType: "beobachtung",
                period: "",
                notes: "",
              }
        }
        initialOutput={
          saved && savedOutput?.success
            ? { output: savedOutput.data, title: saved.title, generationId: saved.id }
            : null
        }
        aiEnabled={isAIConfigured()}
      />
    </RequirePro>
  );
}
