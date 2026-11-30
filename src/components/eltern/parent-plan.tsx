"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Home, Lightbulb, ShieldAlert, ShieldCheck } from "lucide-react";
import { lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { childrenText } from "@/lib/i18n/modules/children";
import type { LibExercise } from "@/lib/library/types";
import { useLibrary } from "@/lib/library/use-library";
import { decodePlan } from "@/lib/parent-plan";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { PrintButton } from "@/components/app/print-button";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";

function subscribeHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/**
 * Öffentliche Seite „Übungen für zu Hause“ (Ziel des QR-Codes). Die Liste steht
 * nur im Fragment der Adresse (#gm-001.fm-012 …) – keine Angaben zum Kind,
 * nichts wird gespeichert oder gesendet.
 */
export function ParentPlan() {
  const T = useModule(childrenText).plan;
  const lang = useLang();
  const lib = useLibrary();
  // null = noch nicht im Browser gelesen (statisch vorgerenderte Seite)
  const hash = useSyncExternalStore<string | null>(
    subscribeHash,
    () => window.location.hash,
    () => null,
  );

  if (hash === null || !lib) {
    return (
      <p role="status" className="rounded-[18px] bg-surface p-6 text-muted shadow-soft">
        {T.loading}
      </p>
    );
  }

  const exercises = decodePlan(hash)
    .map((id) => lib.exercises.find((e) => e.id === id))
    .filter((e): e is LibExercise => Boolean(e && e.parentFriendly && e.homeVersion));

  if (exercises.length === 0) {
    return (
      <section className="rounded-[22px] bg-surface p-8 text-center shadow-soft">
        <h2 className="text-xl font-extrabold">{T.emptyTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{T.emptyText}</p>
        <ButtonLink href={lp(lang, "/eltern/")} className="mt-5">
          {T.toParents}
          <ArrowRight aria-hidden className="size-5" />
        </ButtonLink>
      </section>
    );
  }

  const materialLabel = (id: string) => lib.taxonomy.materials.find((m) => m.id === id)?.label ?? id;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge tone="primary">{T.count(exercises.length)}</Badge>
        <div className="no-print">
          <PrintButton label={T.print} />
        </div>
      </div>

      <ol className="space-y-5">
        {exercises.map((ex, i) => {
          const materials = ex.material.filter((m) => m !== "ohne");
          return (
            <li key={ex.id} className="break-inside-avoid rounded-[22px] bg-surface p-5 shadow-soft sm:p-6 print:shadow-none">
              <div className="grid gap-5 sm:grid-cols-[220px_minmax(0,1fr)] [&>*]:min-w-0">
                <ExerciseIllustration spec={ex.illustration} title={ex.title} className="mx-auto w-full max-w-[260px] self-start" />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="grid size-8 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary">{i + 1}</span>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-subtle">
                      <Clock aria-hidden className="size-4 text-coral" />
                      {T.minutes(ex.durationMin)}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl font-extrabold leading-tight">{ex.title}</h2>
                  <p className="mt-1.5 leading-relaxed text-muted">{ex.summary}</p>

                  <div className="mt-4 rounded-[16px] bg-primary-soft p-4">
                    <p className="flex items-center gap-2 text-sm font-extrabold text-primary">
                      <Home aria-hidden className="size-4" />
                      {T.home}
                    </p>
                    <p className="mt-1 leading-relaxed text-body">{ex.homeVersion}</p>
                  </div>

                  <h3 className="mt-4 text-sm font-extrabold text-ink">{T.steps}</h3>
                  <ol className="mt-1.5 list-decimal space-y-1 pl-5 leading-relaxed text-body">
                    {ex.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>

                  <p className="mt-4 text-sm leading-relaxed text-body">
                    <span className="font-extrabold text-ink">{T.material}: </span>
                    {materials.length ? materials.map(materialLabel).join(", ") : T.noMaterial}
                  </p>
                  <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-body">
                    <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-coral" />
                    <span>
                      <span className="font-extrabold text-ink">{T.easier}: </span>
                      {ex.easier}
                    </span>
                  </p>
                  {ex.safety ? (
                    <p className="mt-2 flex items-start gap-2 rounded-[14px] bg-warn-soft p-3 text-sm leading-relaxed text-warn-ink">
                      <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                      <span>
                        <span className="font-extrabold">{T.safety}: </span>
                        {ex.safety}
                      </span>
                    </p>
                  ) : null}
                  <Link
                    href={lp(lang, `/eltern/${ex.slug}/`)}
                    className="no-print mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm font-bold text-primary hover:underline"
                  >
                    {T.full}
                    <ArrowRight aria-hidden className="size-4" />
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="no-print flex items-start gap-2.5 rounded-[16px] bg-surface p-4 text-sm leading-relaxed text-muted shadow-soft">
        <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
        {T.privacy}
      </p>
    </div>
  );
}
