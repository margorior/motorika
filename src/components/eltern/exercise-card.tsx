import Link from "next/link";
import { Clock } from "lucide-react";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import type { Exercise } from "@/lib/taxonomy";
import { Badge } from "@/components/ui/badge";
import { CategoryIcon } from "./category-icon";

export function ExerciseCard({ exercise, lang }: { exercise: Exercise; lang: Locale }) {
  const t = getDictionary(lang);
  return (
    <Link
      href={lp(lang, `/eltern/${exercise.slug}/`)}
      className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-5 transition-colors hover:border-[#e2c47a]"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-ink">
          <CategoryIcon category={exercise.category} />
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-muted">
          <Clock aria-hidden className="size-3.5" />
          {t.eltern.duration(exercise.duration_min)}
        </span>
      </div>
      <h3 className="mt-4 text-lg font-semibold leading-snug group-hover:text-primary">
        {exercise.title}
      </h3>
      <p className="mt-1.5 line-clamp-3 text-sm text-muted">{exercise.summary}</p>
      <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
        {exercise.age_groups.map((a) => (
          <Badge key={a} tone="accent">
            {t.taxonomy.ageGroups[a]}
          </Badge>
        ))}
        {exercise.focus_areas.map((f) => (
          <Badge key={f} tone="neutral">
            {t.taxonomy.focusAreas[f]}
          </Badge>
        ))}
      </div>
    </Link>
  );
}
