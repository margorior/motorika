import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProTeaser } from "@/components/eltern/pro-teaser";
import { toCardData } from "@/components/library/helpers";
import { ParentExerciseDetail } from "@/components/library/parent-exercise-detail";
import { getDictionary, isLocale, type Locale } from "@/lib/i18n";
import { getLibrary, parentExercises } from "@/lib/library/static";
import type { LibExercise } from "@/lib/library/types";

type Props = { params: Promise<{ lang: string; slug: string }> };

async function resolve(params: Props["params"]): Promise<{ lang: Locale; slug: string }> {
  const { lang, slug } = await params;
  return { lang: isLocale(lang) ? lang : "de", slug };
}

function findParentExercise(lang: Locale, slug: string): LibExercise | null {
  return parentExercises(lang).find((e) => e.slug === slug) ?? null;
}

// Eine statische Seite je elterngeeigneter Übung und Sprache (Slugs sind in DE und FR gleich).
export const dynamicParams = false;

export function generateStaticParams() {
  return parentExercises("de").map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await resolve(params);
  const exercise = findParentExercise(lang, slug);
  if (!exercise) return { title: getDictionary(lang).common.notFoundTitle };
  return { title: exercise.title, description: exercise.summary };
}

export default async function ParentExercisePage({ params }: Props) {
  const { lang, slug } = await resolve(params);
  const exercise = findParentExercise(lang, slug);
  if (!exercise) notFound();
  const { taxonomy } = getLibrary(lang);

  // Ähnliche Übungen: gemeinsame Hauptbereiche, passendes Alter
  const main = Object.entries(exercise.domains)
    .filter(([, w]) => w >= 2)
    .map(([d]) => d);
  const related = parentExercises(lang)
    .filter((e) => e.slug !== exercise.slug && e.ageMin <= exercise.ageMax && e.ageMax >= exercise.ageMin)
    .map((e) => ({ e, score: main.reduce((s, d) => s + (e.domains[d] ?? 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || a.e.title.localeCompare(b.e.title, lang))
    .slice(0, 3)
    .map((x) => toCardData(x.e, taxonomy));

  return (
    <>
      <ParentExerciseDetail exercise={exercise} taxonomy={taxonomy} lang={lang} related={related} />
      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <ProTeaser lang={lang} />
      </section>
    </>
  );
}
