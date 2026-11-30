import type { Metadata } from "next";
import { Suspense } from "react";
import { Dices } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { MaterialLoader } from "@/components/app/tools/material-loader";
import { ToolTabs } from "@/components/app/tools/tool-tabs";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { materialText } from "@/lib/i18n/modules/material";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.material.title };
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
        icon={<Dices aria-hidden className="size-5" />}
        title={t.app.material.title}
        text={moduleFor(materialText, lang).pageText}
      />
      <Suspense fallback={<ToolLoading />}>
        <MaterialLoader />
      </Suspense>
    </RequirePro>
  );
}
