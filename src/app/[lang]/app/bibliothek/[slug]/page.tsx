import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RequirePro } from "@/components/app/pro-gate";
import { ExerciseDetail } from "@/components/library/exercise-detail";
import { getDictionary, isLocale, lp, type Locale } from "@/lib/i18n";
import { allExerciseSlugs, getExerciseBySlug, getLibrary } from "@/lib/library/static";

type Props = { params: Promise<{ lang: string; slug: string }> };

async function resolve(params: Props["params"]): Promise<{ lang: Locale; slug: string }> {
  const { lang, slug } = await params;
  return { lang: isLocale(lang) ? lang : "de", slug };
}

// Alle 129 Übungen werden je Sprache statisch erzeugt (Slugs in DE und FR gleich).
export const dynamicParams = false;

export function generateStaticParams() {
  return allExerciseSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await resolve(params);
  const exercise = getExerciseBySlug(lang, slug);
  if (!exercise) return { title: getDictionary(lang).common.notFoundTitle };
  return { title: exercise.title, description: exercise.summary };
}

export default async function LibraryExercisePage({ params }: Props) {
  const { lang, slug } = await resolve(params);
  const exercise = getExerciseBySlug(lang, slug);
  if (!exercise) notFound();
  return (
    <RequirePro>
      <ExerciseDetail
        exercise={exercise}
        taxonomy={getLibrary(lang).taxonomy}
        lang={lang}
        backHref={lp(lang, "/app/bibliothek/")}
      />
    </RequirePro>
  );
}
