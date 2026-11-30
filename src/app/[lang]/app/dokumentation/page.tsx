import type { Metadata } from "next";
import { Suspense } from "react";
import { FileText } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { BerichtLoader } from "@/components/app/tools/bericht-loader";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { reportText } from "@/lib/i18n/modules/report";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.dokumentation.title };
}

export default async function Page({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <RequirePro>
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<FileText aria-hidden className="size-5" />}
        title={t.app.dokumentation.title}
        text={moduleFor(reportText, lang).pageText}
      />
      <Suspense fallback={<ToolLoading />}>
        <BerichtLoader />
      </Suspense>
    </RequirePro>
  );
}
