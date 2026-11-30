import type { Metadata } from "next";
import { Placeholder } from "@/components/ui/prose";
import DatenschutzDe from "@/content/legal/de/datenschutz";
import DatenschutzFr from "@/content/legal/fr/datenschutz";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.nav.datenschutz };
}

export default async function DatenschutzPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">{t.nav.datenschutz}</h1>
      <p className="mt-2 text-sm text-muted">
        {t.legal.asOf} <Placeholder>{t.legal.datePlaceholder}</Placeholder>
      </p>
      <div className="mt-8">{lang === "fr" ? <DatenschutzFr /> : <DatenschutzDe />}</div>
    </div>
  );
}
