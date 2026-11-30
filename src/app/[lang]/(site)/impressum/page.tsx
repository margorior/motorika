import type { Metadata } from "next";
import { Placeholder } from "@/components/ui/prose";
import ImpressumDe from "@/content/legal/de/impressum";
import ImpressumFr from "@/content/legal/fr/impressum";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.nav.impressum };
}

export default async function ImpressumPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t.nav.impressum}</h1>
      <p className="mt-2 text-sm text-muted">
        {t.legal.asOf} <Placeholder>{t.legal.datePlaceholder}</Placeholder>
      </p>
      <div className="mt-8">{lang === "fr" ? <ImpressumFr /> : <ImpressumDe />}</div>
    </div>
  );
}
