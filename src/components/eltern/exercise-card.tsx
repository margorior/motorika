import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import type { Exercise } from "@/lib/taxonomy";
import { CategoryIcon } from "./category-icon";

/** Übung als Karte mit Icon-Kachel und Koralle-Pfeil (Design „Soft“). */
export function ExerciseCard({ exercise, lang }: { exercise: Exercise; lang: Locale }) {
  const t = getDictionary(lang);
  return (
    <Link
      href={lp(lang, `/eltern/${exercise.slug}/`)}
      className="group flex h-full items-start gap-4 rounded-[18px] bg-surface p-4 shadow-soft transition-shadow hover:shadow-raised sm:p-5"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-primary-soft text-primary">
        <CategoryIcon category={exercise.category} className="size-6" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base font-bold leading-snug sm:text-[1.05rem]">{exercise.title}</span>
        <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{exercise.summary}</span>
        <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-semibold text-subtle">
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden className="size-3.5 text-coral" />
            {t.eltern.duration(exercise.duration_min)}
          </span>
          <span>{exercise.age_groups.map((a) => t.taxonomy.ageGroups[a]).join(" · ")}</span>
          {exercise.focus_areas.map((f) => (
            <span key={f} className="rounded-full bg-fill px-2.5 py-0.5">
              {t.taxonomy.focusAreas[f]}
            </span>
          ))}
        </span>
      </span>
      <ArrowRight
        aria-hidden
        className="mt-3 size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
