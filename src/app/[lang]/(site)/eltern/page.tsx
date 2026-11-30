import type { Metadata } from "next";
import { Suspense } from "react";
import { ProTeaser } from "@/components/eltern/pro-teaser";
import { labelOf, toCardData } from "@/components/library/helpers";
import { ParentsBrowser } from "@/components/library/parents-browser";
import { Badge } from "@/components/ui/badge";
import { SoftDots } from "@/components/ui/soft-dots";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { parentsText } from "@/lib/i18n/modules/parents";
import { getLibrary, parentExercises } from "@/lib/library/static";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const lang = await langFromParams(params);
  const P = moduleFor(parentsText, lang);
  return { title: P.title, description: P.intro(parentExercises(lang).length) };
}

export default async function ElternPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  const P = moduleFor(parentsText, lang);
  const { taxonomy } = getLibrary(lang);
  const list = parentExercises(lang);
  const exercises = list.map((ex) => toCardData(ex, taxonomy, ex.homeVersion ? [ex.homeVersion] : []));
  const domainIds = new Set(list.flatMap((ex) => Object.keys(ex.domains)));
  const domains = [...domainIds]
    .map((id) => ({ value: id, label: labelOf(taxonomy.domains, id) }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="relative mx-auto max-w-6xl px-4 pb-4 pt-10 sm:px-6 sm:pt-14">
          <SoftDots variant="header" className="hidden sm:block" />
          <Badge tone="primary">{t.landing.parentsSpaceBadge}</Badge>
          <h1 className="mt-3 text-[2rem] font-extrabold leading-tight sm:text-5xl">{P.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">{P.intro(list.length)}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<p className="text-muted">{t.common.loading}</p>}>
          <ParentsBrowser exercises={exercises} domains={domains} ageBands={taxonomy.ageBands} />
        </Suspense>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <ProTeaser lang={lang} />
      </section>
    </>
  );
}
