import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Eye, Home, Lightbulb, ShieldAlert, TrendingDown, TrendingUp, Users } from "lucide-react";
import { PrintButton } from "@/components/app/print-button";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { Locale } from "@/lib/i18n";
import { moduleFor } from "@/lib/i18n/module";
import { libraryText } from "@/lib/i18n/modules/library";
import type { LibExercise, LibTaxonomy } from "@/lib/library/types";
import { exerciseCategory, labelOf, sortedDomains } from "./helpers";

function Section({
  id,
  title,
  icon,
  children,
  className,
}: {
  id: string;
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="flex items-center gap-2 text-lg font-extrabold">
        {icon}
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-bold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-ink">{children}</dd>
    </div>
  );
}

/**
 * Vollständige Fachansicht einer Übung (Profi-Bereich). Server-Komponente,
 * statisch erzeugt; druckfreundlich (Zeichnung im Druck schwarz-weiß).
 */
export function ExerciseDetail({
  exercise: ex,
  taxonomy,
  lang,
  backHref,
}: {
  exercise: LibExercise;
  taxonomy: LibTaxonomy;
  lang: Locale;
  backHref: string;
}) {
  const T = moduleFor(libraryText, lang);
  const D = T.detail;
  const materials = ex.material.filter((m) => m !== "ohne");
  const adaptations = Object.entries(ex.adaptations);
  const alt = D.illustrationAlt(ex.title);
  const join = (list: { id: string; label: string }[], ids: string[]) => ids.map((id) => labelOf(list, id)).join(" · ");

  return (
    <article className="print-doc mx-auto max-w-5xl">
      <div className="no-print flex flex-wrap items-center justify-between gap-2">
        <Link
          href={backHref}
          className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-bold text-subtle hover:text-primary"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {D.backToList}
        </Link>
        <PrintButton label={D.print} />
      </div>

      <header className="mt-4 grid gap-6 md:grid-cols-[1fr_320px] md:items-start [&>*]:min-w-0">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="primary">{T.categories[exerciseCategory(ex)]}</Badge>
            {ex.parentFriendly ? <Badge tone="outline">{D.parentFriendly}</Badge> : null}
          </div>
          <h1 className="mt-3 text-[1.7rem] font-extrabold leading-tight sm:text-4xl">{ex.title}</h1>
          <p className="mt-3 text-base leading-relaxed text-muted sm:text-lg">{ex.summary}</p>
          <dl
            aria-label={D.facts}
            className="print-reset mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-[18px] bg-surface p-4 shadow-soft sm:grid-cols-3"
          >
            <Fact label={D.age}>{T.card.ages(ex.ageMin, ex.ageMax)}</Fact>
            <Fact label={D.duration}>{T.card.duration(ex.durationMin)}</Fact>
            <Fact label={D.intensity}>{D.intensityLevels[ex.intensity - 1]}</Fact>
            <Fact label={D.difficulty}>{D.difficultyLevels[ex.difficulty - 1]}</Fact>
            <Fact label={D.phases}>{join(taxonomy.phases, ex.phases)}</Fact>
            <Fact label={D.settings}>{join(taxonomy.settings, ex.settings)}</Fact>
            <div className="col-span-2 sm:col-span-3">
              <Fact label={D.places}>{join(taxonomy.places, ex.places)}</Fact>
            </div>
          </dl>
        </div>
        <div className="mx-auto w-full max-w-[360px] md:max-w-none">
          <ExerciseIllustration spec={ex.illustration} title={alt} className="no-print shadow-soft" />
          <ExerciseIllustration spec={ex.illustration} title={alt} mono className="print-only bg-transparent" />
        </div>
      </header>

      <Section id="ex-domains" title={D.domainsTitle} className="mt-8">
        <ul className="flex flex-wrap gap-2">
          {sortedDomains(ex).map(([d, w]) => (
            <li
              key={d}
              className={cn(
                "inline-flex min-h-9 items-center gap-2 rounded-full px-3.5 text-sm font-semibold",
                w >= 3 ? "bg-primary-soft text-primary" : "bg-surface text-subtle shadow-chip",
              )}
            >
              {labelOf(taxonomy.domains, d)}
              <span className={cn("text-xs font-bold", w >= 3 ? "text-primary" : "text-muted")}>
                · {D.weights[Math.min(3, Math.max(1, w)) - 1]}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] [&>*]:min-w-0">
        <div className="space-y-8">
          <Section id="ex-steps" title={D.stepsTitle}>
            <ol className="space-y-4">
              {ex.steps.map((s, i) => (
                <li key={s} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft font-extrabold text-primary">
                    {i + 1}
                  </span>
                  <p className="pt-1.5 leading-relaxed">{s}</p>
                </li>
              ))}
            </ol>
          </Section>

          <div className="grid gap-3 sm:grid-cols-2">
            <section aria-labelledby="ex-easier" className="print-reset rounded-[18px] bg-surface p-4 shadow-soft">
              <h2 id="ex-easier" className="flex items-center gap-2 font-extrabold">
                <TrendingDown aria-hidden className="size-5 text-coral" />
                {D.easierTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed">{ex.easier}</p>
            </section>
            <section aria-labelledby="ex-harder" className="print-reset rounded-[18px] bg-surface p-4 shadow-soft">
              <h2 id="ex-harder" className="flex items-center gap-2 font-extrabold">
                <TrendingUp aria-hidden className="size-5 text-coral" />
                {D.harderTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed">{ex.harder}</p>
            </section>
          </div>

          {ex.groupVariant ? (
            <Section id="ex-group" title={D.groupVariantTitle} icon={<Users aria-hidden className="size-5 text-coral" />}>
              <p className="leading-relaxed">{ex.groupVariant}</p>
            </Section>
          ) : null}

          <Section id="ex-why" title={D.whyTitle} icon={<Lightbulb aria-hidden className="size-5 text-coral" />}>
            <p className="leading-relaxed">{ex.why}</p>
          </Section>

          {adaptations.length ? (
            <Section id="ex-adapt" title={D.adaptationsTitle}>
              <dl className="print-reset divide-y divide-line rounded-[18px] bg-surface shadow-soft">
                {adaptations.map(([pid, text]) => (
                  <div key={pid} className="p-4">
                    <dt className="text-sm font-bold text-primary">{labelOf(taxonomy.problems, pid)}</dt>
                    <dd className="mt-1 text-sm leading-relaxed">{text}</dd>
                  </div>
                ))}
              </dl>
            </Section>
          ) : null}
        </div>

        <aside className="space-y-6">
          <Section id="ex-material" title={D.materialTitle}>
            {materials.length ? (
              <ul className="print-reset space-y-2 rounded-[18px] bg-surface p-4 shadow-soft">
                {materials.map((m) => (
                  <li key={m} className="flex items-start gap-3 text-sm">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-coral" strokeWidth={2.4} />
                    <span>{labelOf(taxonomy.materials, m)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{D.noMaterial}</p>
            )}
          </Section>

          <Section id="ex-observe" title={D.observeTitle} icon={<Eye aria-hidden className="size-5 text-coral" />}>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
              {ex.observe.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </Section>

          {ex.safety ? (
            <section aria-labelledby="ex-safety" className="print-reset rounded-[18px] bg-warn-soft p-4">
              <h2 id="ex-safety" className="flex items-center gap-2 font-extrabold text-ink">
                <ShieldAlert aria-hidden className="size-5 text-warn-ink" />
                {D.safetyTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink">{ex.safety}</p>
            </section>
          ) : null}

          {ex.homeVersion ? (
            <section aria-labelledby="ex-home" className="print-reset rounded-[18px] bg-primary-soft p-4">
              <h2 id="ex-home" className="flex items-center gap-2 font-extrabold text-ink">
                <Home aria-hidden className="size-5 text-primary" />
                {D.homeTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-body">{ex.homeVersion}</p>
            </section>
          ) : null}
        </aside>
      </div>
    </article>
  );
}
