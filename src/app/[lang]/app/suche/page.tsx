import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { SucheTool } from "@/components/app/tools/suche-tool";
import { ToolTabs } from "@/components/app/tools/tool-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { searchText } from "@/lib/i18n/modules/search";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  return { title: moduleFor(searchText, await langFromParams(params)).title };
}

export default async function Page({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  const S = moduleFor(searchText, lang);
  return (
    <RequirePro>
      <ToolTabs />
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<Search aria-hidden className="size-5" />}
        title={S.title}
        text={S.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <SucheTool />
      </Suspense>
    </RequirePro>
  );
}
