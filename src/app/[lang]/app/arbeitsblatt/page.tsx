import type { Metadata } from "next";
import { Suspense } from "react";
import { PenLine } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { ArbeitsblattLoader } from "@/components/app/tools/arbeitsblatt-loader";
import { ToolTabs } from "@/components/app/tools/tool-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { worksheetText } from "@/lib/i18n/modules/worksheet";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.arbeitsblatt.title };
}

export default async function Page({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <RequirePro>
      <ToolTabs />
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<PenLine aria-hidden className="size-5" />}
        title={t.app.arbeitsblatt.title}
        text={moduleFor(worksheetText, lang).pageText}
      />
      <Suspense fallback={<ToolLoading />}>
        <ArbeitsblattLoader />
      </Suspense>
    </RequirePro>
  );
}
