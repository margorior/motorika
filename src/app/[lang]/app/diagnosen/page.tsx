import type { Metadata } from "next";
import { Suspense } from "react";
import { Stethoscope } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { DiagnoseLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.diagnosen.title };
}

export default async function Page({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <RequirePro>
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<Stethoscope aria-hidden className="size-5" />}
        title={t.app.diagnosen.title}
        text={t.app.diagnosen.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <DiagnoseLoader />
      </Suspense>
    </RequirePro>
  );
}
