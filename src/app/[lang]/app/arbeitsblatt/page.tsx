import type { Metadata } from "next";
import { Suspense } from "react";
import { PenLine } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { ArbeitsblattLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.arbeitsblatt.title };
}

export default async function Page({ params }: LangPageProps) {
  const t = getDictionary(await langFromParams(params));
  return (
    <RequirePro>
      <PageHeader
        icon={<PenLine aria-hidden className="size-5" />}
        title={t.app.arbeitsblatt.title}
        text={t.app.arbeitsblatt.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <ArbeitsblattLoader />
      </Suspense>
    </RequirePro>
  );
}
