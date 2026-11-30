import Link from "next/link";
import { ArrowRight, Clock, Users } from "lucide-react";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import type { Locale } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { libraryText } from "@/lib/i18n/modules/library";
import type { ExerciseCardData } from "./helpers";

/**
 * Übungskarte mit Zeichnung (Design „Soft“). Mobil: Zeichnung links,
 * ab sm: Zeichnung oben. Ohne Hooks – in Server- und Client-Komponenten nutzbar.
 */
export function ExerciseCard({
  exercise,
  href,
  lang,
}: {
  exercise: ExerciseCardData;
  href: string;
  lang: Locale;
}) {
  const T = moduleFor(libraryText, lang);
  return (
    <Link
      href={href}
      className="group flex h-full gap-4 rounded-[18px] bg-surface p-3 shadow-soft transition-shadow hover:shadow-raised sm:flex-col sm:gap-0 sm:p-0"
    >
      <ExerciseIllustration
        spec={exercise.illustration}
        className="w-28 shrink-0 self-start sm:w-full sm:rounded-b-none sm:rounded-t-[18px]"
      />
      <span className="flex min-w-0 flex-1 flex-col sm:p-4">
        <span className="text-[0.95rem] font-bold leading-snug text-ink sm:text-base">{exercise.title}</span>
        <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{exercise.summary}</span>
        <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-3 text-xs font-semibold text-subtle">
          <span className="inline-flex items-center gap-1">
            <Clock aria-hidden className="size-3.5 text-coral" />
            {T.card.duration(exercise.durationMin)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users aria-hidden className="size-3.5 text-coral" />
            {T.card.ages(exercise.ageMin, exercise.ageMax)}
          </span>
          <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-primary">{exercise.mainDomain}</span>
        </span>
      </span>
      <ArrowRight
        aria-hidden
        className="mt-1 hidden size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5 min-[420px]:block sm:hidden"
      />
    </Link>
  );
}
