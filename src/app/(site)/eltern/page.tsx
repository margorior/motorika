import type { Metadata } from "next";
import { Suspense } from "react";
import { ExerciseBrowser } from "@/components/eltern/exercise-browser";
import { ProTeaser } from "@/components/eltern/pro-teaser";
import { Badge } from "@/components/ui/badge";
import { getExercises } from "@/lib/exercises";
import { t } from "@/lib/i18n";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: t.eltern.title,
  description: t.eltern.intro,
};

export default async function ElternPage() {
  const { exercises, source } = await getExercises();

  return (
    <>
      <section className="border-b border-line bg-accent-soft">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <Badge tone="accentSolid">
            {t.landing.parentsSpaceBadge}
          </Badge>
          <h1 className="mt-3 text-3xl font-bold sm:text-5xl">{t.eltern.title}</h1>
          <p className="mt-3 max-w-2xl text-base text-ink/80 sm:text-lg">{t.eltern.intro}</p>
          {source === "fallback" ? (
            <p className="mt-3 text-xs text-muted">{t.eltern.fallbackNotice}</p>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<p className="text-muted">{t.common.loading}</p>}>
          <ExerciseBrowser exercises={exercises} />
        </Suspense>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
        <ProTeaser />
      </section>
    </>
  );
}
