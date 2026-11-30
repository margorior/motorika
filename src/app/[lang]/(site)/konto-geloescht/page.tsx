import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.datenschutz.deleted, robots: { index: false } };
}

export default async function AccountDeletedPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 text-center">
      <CircleCheck aria-hidden className="mx-auto size-12 text-primary" />
      <h1 className="mt-4 text-3xl font-extrabold">{t.app.datenschutz.deleted}</h1>
      <p className="mt-3 text-muted">{t.app.datenschutz.deletedText}</p>
      <div className="mt-8">
        <ButtonLink href={lp(lang, "/")}>{t.common.toHome}</ButtonLink>
      </div>
    </div>
  );
}
