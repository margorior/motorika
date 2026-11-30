import Link from "next/link";
import { ArrowLeft, Check, Clock, Home, Info, Lightbulb, ShieldAlert, TrendingDown, TrendingUp } from "lucide-react";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Badge } from "@/components/ui/badge";
import { SoftDots } from "@/components/ui/soft-dots";
import { lp, type Locale } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { libraryText } from "@/lib/i18n/modules/library";
import { parentsText } from "@/lib/i18n/modules/parents";
import type { LibExercise, LibTaxonomy } from "@/lib/library/types";
import { ExerciseCard } from "./exercise-card";
import { exerciseCategory, labelOf, sortedDomains, type ExerciseCardData } from "./helpers";

/** Übungsseite im Elternbereich: Version für zu Hause zuerst, dann Anleitung. */
export function ParentExerciseDetail({
  exercise: ex,
  taxonomy,
  lang,
  related,
}: {
  exercise: LibExercise;
  taxonomy: LibTaxonomy;
  lang: Locale;
  related: ExerciseCardData[];
}) {
  const P = moduleFor(parentsText, lang);
  const L = moduleFor(libraryText, lang);
  const materials = ex.material.filter((m) => m !== "ohne");
  const domains = sortedDomains(ex).filter(([, w]) => w >= 2);

  return (
    <article>
      <header className="relative">
        <div className="relative mx-auto max-w-5xl px-4 pb-2 pt-4 sm:px-6 sm:pt-8">
          <SoftDots variant="header" />
          <Link
            href={lp(lang, "/eltern/")}
            className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-bold text-subtle hover:text-primary"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {P.backToList}
          </Link>
          <div className="mt-4 grid gap-6 md:grid-cols-[1fr_340px] md:items-center [&>*]:min-w-0">
            <div>
              <Badge tone="primary">{L.categories[exerciseCategory(ex)]}</Badge>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{ex.title}</h1>
              <p className="mt-3 text-lg leading-relaxed text-muted">{ex.summary}</p>
              <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-3 rounded-[18px] bg-surface p-4 text-sm shadow-soft">
                <div className="flex items-center gap-2">
                  <dt className="sr-only">{P.durationLabel}</dt>
                  <Clock aria-hidden className="size-4 text-coral" />
                  <dd className="font-semibold">{L.card.duration(ex.durationMin)}</dd>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <dt className="mr-1 text-muted">{P.suitableFor}</dt>
                  <dd>
                    <Badge tone="primary">{P.ageBand(ex.ageMin, ex.ageMax)}</Badge>
                  </dd>
                </div>
                {domains.length ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <dt className="mr-1 text-muted">{P.focusTitle}</dt>
                    {domains.map(([d]) => (
                      <dd key={d}>
                        <Badge tone="outline">{labelOf(taxonomy.domains, d)}</Badge>
                      </dd>
                    ))}
                  </div>
                ) : null}
              </dl>
            </div>
            <ExerciseIllustration
              spec={ex.illustration}
              title={L.detail.illustrationAlt(ex.title)}
              className="mx-auto w-full max-w-[340px] shadow-soft"
            />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        {ex.homeVersion ? (
          <section aria-labelledby="home" className="rounded-[20px] bg-primary-soft p-5 sm:p-6">
            <h2 id="home" className="flex items-center gap-2 text-xl font-extrabold text-ink">
              <Home aria-hidden className="size-5 text-primary" />
              {P.homeTitle}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-body sm:text-lg">{ex.homeVersion}</p>
          </section>
        ) : null}

        <section aria-labelledby="material">
          <h2 id="material" className="text-xl font-extrabold">
            {P.materialTitle}
          </h2>
          {materials.length ? (
            <ul className="mt-3 space-y-2 rounded-[18px] bg-surface p-4 shadow-soft">
              {materials.map((m) => (
                <li key={m} className="flex items-start gap-3">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-coral" strokeWidth={2.4} />
                  <span>{labelOf(taxonomy.materials, m)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-muted">{P.noMaterial}</p>
          )}
        </section>

        <section aria-labelledby="steps">
          <h2 id="steps" className="text-xl font-extrabold">
            {P.stepsTitle}
          </h2>
          <ol className="mt-4 space-y-4">
            {ex.steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft font-extrabold text-primary">
                  {i + 1}
                </span>
                <p className="pt-1.5 leading-relaxed">{s}</p>
              </li>
            ))}
          </ol>
        </section>

        <div className="grid gap-3 sm:grid-cols-2">
          <section aria-labelledby="easier" className="rounded-[18px] bg-surface p-5 shadow-soft">
            <h2 id="easier" className="flex items-center gap-2 font-extrabold">
              <TrendingDown aria-hidden className="size-5 text-coral" />
              {P.easierTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed">{ex.easier}</p>
          </section>
          <section aria-labelledby="harder" className="rounded-[18px] bg-surface p-5 shadow-soft">
            <h2 id="harder" className="flex items-center gap-2 font-extrabold">
              <TrendingUp aria-hidden className="size-5 text-coral" />
              {P.harderTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed">{ex.harder}</p>
          </section>
        </div>

        <section aria-labelledby="why">
          <h2 id="why" className="flex items-center gap-2 text-xl font-extrabold">
            <Lightbulb aria-hidden className="size-5 text-coral" />
            {P.whyTitle}
          </h2>
          <p className="mt-3 leading-relaxed">{ex.why}</p>
        </section>

        {ex.safety ? (
          <section aria-labelledby="safety" className="rounded-[18px] bg-warn-soft p-5">
            <h2 id="safety" className="flex items-center gap-2 font-extrabold text-ink">
              <ShieldAlert aria-hidden className="size-5 text-warn-ink" />
              {P.safetyTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink">{ex.safety}</p>
          </section>
        ) : null}

        <p className="flex gap-3 rounded-[16px] bg-surface p-4 text-sm leading-relaxed text-body shadow-soft">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          {P.disclaimer}
        </p>
      </div>

      {related.length ? (
        <section aria-labelledby="related" className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <h2 id="related" className="mb-4 text-xl font-extrabold">
            {P.related}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 [&>*]:min-w-0">
            {related.map((e) => (
              <li key={e.slug}>
                <ExerciseCard exercise={e} href={lp(lang, `/eltern/${e.slug}/`)} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
}
