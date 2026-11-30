import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, Clock, Info, Shuffle } from "lucide-react";
import { CategoryIcon } from "@/components/eltern/category-icon";
import { ExerciseCard } from "@/components/eltern/exercise-card";
import { ProTeaser } from "@/components/eltern/pro-teaser";
import { Badge } from "@/components/ui/badge";
import { exerciseSlugs, getExercise, getExercises } from "@/lib/exercises";
import { getDictionary, isLocale, lp, type Locale } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; slug: string }> };

async function resolve(params: Props["params"]): Promise<{ lang: Locale; slug: string }> {
  const { lang, slug } = await params;
  return { lang: isLocale(lang) ? lang : "de", slug };
}

// Alle Übungsseiten werden beim Build aus src/data/exercises*.json erzeugt (gleiche Slugs je Sprache).
export const dynamicParams = false;

export function generateStaticParams() {
  return exerciseSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await resolve(params);
  const exercise = getExercise(slug, lang);
  if (!exercise) return { title: getDictionary(lang).common.notFoundTitle };
  return { title: exercise.title, description: exercise.summary };
}

export default async function ExercisePage({ params }: Props) {
  const { lang, slug } = await resolve(params);
  const t = getDictionary(lang);
  const exercise = getExercise(slug, lang);
  if (!exercise) notFound();
  const exercises = getExercises(lang);

  const related = exercises
    .filter(
      (e) =>
        e.slug !== exercise.slug &&
        (e.category === exercise.category ||
          e.focus_areas.some((f) => exercise.focus_areas.includes(f))),
    )
    .slice(0, 3);

  return (
    <article>
      <header className="border-b border-line bg-accent-soft">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
          <Link
            href={lp(lang, "/eltern/")}
            className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink hover:text-primary"
          >
            <ArrowLeft aria-hidden className="size-4" />
            {t.eltern.backToList}
          </Link>
          <div className="mt-3 flex items-center gap-2 text-sm font-medium text-ink/80">
            <CategoryIcon category={exercise.category} className="size-4" />
            {t.taxonomy.categories[exercise.category]}
          </div>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{exercise.title}</h1>
          <p className="mt-3 text-lg text-ink/80">{exercise.summary}</p>
          <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <div className="flex items-center gap-2">
              <dt className="sr-only">{t.eltern.durationLabel}</dt>
              <Clock aria-hidden className="size-4 text-ink/70" />
              <dd className="font-semibold">{t.eltern.duration(exercise.duration_min)}</dd>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <dt className="mr-1 text-ink/70">{t.eltern.suitableFor}</dt>
              {exercise.age_groups.map((a) => (
                <dd key={a}>
                  <Badge tone="accentSolid">
                    {t.taxonomy.ageGroups[a]}
                  </Badge>
                </dd>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <dt className="mr-1 text-ink/70">{t.eltern.focusTitle}</dt>
              {exercise.focus_areas.map((f) => (
                <dd key={f}>
                  <Badge tone="outline">
                    {t.taxonomy.focusAreas[f]}
                  </Badge>
                </dd>
              ))}
            </div>
          </dl>
        </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <section aria-labelledby="material">
          <h2 id="material" className="text-xl font-bold">
            {t.eltern.materialTitle}
          </h2>
          {exercise.material.length ? (
            <ul className="mt-3 space-y-2">
              {exercise.material.map((m) => (
                <li key={m} className="flex items-start gap-3">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-muted">{t.eltern.noMaterial}</p>
          )}
        </section>

        <section aria-labelledby="steps">
          <h2 id="steps" className="text-xl font-bold">
            {t.eltern.stepsTitle}
          </h2>
          <ol className="mt-4 space-y-4">
            {exercise.steps.map((s, i) => (
              <li key={s} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-display font-bold text-accent-ink">
                  {i + 1}
                </span>
                <p className="pt-1.5 leading-relaxed">{s}</p>
              </li>
            ))}
          </ol>
        </section>

        {exercise.variations.length ? (
          <section aria-labelledby="variations" className="rounded-[var(--radius-card)] border border-line bg-surface p-5">
            <h2 id="variations" className="flex items-center gap-2 text-lg font-bold">
              <Shuffle aria-hidden className="size-5 text-primary" />
              {t.eltern.variationsTitle}
            </h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {exercise.variations.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="flex gap-3 rounded-[var(--radius-field)] bg-bg p-4 text-sm text-muted">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          {t.eltern.safetyNote}
        </p>
      </div>

      {related.length ? (
        <section className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
          <h2 className="mb-4 text-xl font-bold">{t.eltern.related}</h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((e) => (
              <li key={e.slug}>
                <ExerciseCard exercise={e} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <ProTeaser lang={lang} />
      </section>
    </article>
  );
}
