import type { Metadata } from "next";
import { Suspense } from "react";
import { ClipboardList } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { StundeLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.stunde.title };
}

export default async function Page({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <RequirePro>
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<ClipboardList aria-hidden className="size-5" />}
        title={t.app.stunde.title}
        text={t.app.stunde.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <StundeLoader />
      </Suspense>
    </RequirePro>
  );
}
