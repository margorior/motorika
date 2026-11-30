import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PrivacyCenter } from "@/components/app/privacy-center";
import { PageHeader } from "@/components/ui/page-header";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.datenschutz.title };
}

export default async function DatenschutzCenterPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <>
      <PageHeader
        backHref={lp(lang, "/app/")}
        backLabel={t.common.back}
        icon={<ShieldCheck aria-hidden className="size-5" />}
        title={t.app.datenschutz.title}
        text={t.app.datenschutz.text}
      />
      <PrivacyCenter />
    </>
  );
}
