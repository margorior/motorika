import type { Metadata } from "next";
import { Suspense } from "react";
import { History } from "lucide-react";
import { ToolLoading } from "@/components/app/pro-gate";
import { VerlaufList } from "@/components/app/verlauf-list";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.verlauf.title };
}

export default async function VerlaufPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <>
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<History aria-hidden className="size-5" />}
        title={t.app.verlauf.title}
        text={t.app.verlauf.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <VerlaufList />
      </Suspense>
    </>
  );
}
