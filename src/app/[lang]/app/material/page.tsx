import type { Metadata } from "next";
import { Suspense } from "react";
import { Dices } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { MaterialLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.material.title };
}

export default async function Page({ params }: LangPageProps) {
  const t = getDictionary(await langFromParams(params));
  return (
    <RequirePro>
      <PageHeader
        icon={<Dices aria-hidden className="size-5" />}
        title={t.app.material.title}
        text={t.app.material.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <MaterialLoader />
      </Suspense>
    </RequirePro>
  );
}
