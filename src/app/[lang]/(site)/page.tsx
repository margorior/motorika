import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  ClipboardList,
  Dices,
  FileText,
  Lock,
  PenLine,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  Trash2,
  UserRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { IS_DEMO } from "@/lib/config";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";
import { cn } from "@/lib/cn";

const FEATURE_ICONS = {
  stunde: ClipboardList,
  arbeitsblatt: PenLine,
  material: Dices,
  foerderziele: Target,
  diagnosen: Stethoscope,
  dokumentation: FileText,
} as const;

const TRUST_ICONS = [Server, UserRound, Lock, Trash2];

export default async function LandingPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  const L = t.landing;
  // Ohne Supabase (Demo-Build): direkt in den Profi-Bereich statt zur Registrierung
  const proHref = lp(lang, IS_DEMO ? "/app/" : "/registrieren/");
  const proLabel = IS_DEMO ? L.heroCtaDemo : L.heroCtaPro;
  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-20 lg:grid-cols-[1.1fr_1fr] [&>*]:min-w-0">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{L.heroEyebrow}</p>
            <h1 className="mt-3 text-4xl font-bold leading-[1.05] sm:text-6xl">{L.heroTitle}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">{L.heroText}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={proHref} size="lg">
                {proLabel}
                <ArrowRight aria-hidden className="size-4" />
              </ButtonLink>
              <ButtonLink href={lp(lang, "/eltern/")} variant="accent" size="lg">
                {L.heroCtaParents}
              </ButtonLink>
            </div>
            <p className="mt-4 text-sm text-muted">{L.heroNote}</p>
          </div>

          {/* Vorschau eines Stundenbilds */}
          <div className="relative">
            <div className="absolute -right-10 -top-10 size-48 rounded-full bg-accent-soft" aria-hidden />
            <div className="relative rounded-[20px] border border-line bg-surface p-5 shadow-[0_12px_40px_rgb(20_32_30/0.08)] sm:p-6">
              <div className="flex items-center gap-2 rounded-full border border-line bg-bg px-4 py-2.5 text-sm text-muted">
                <Sparkles aria-hidden className="size-4 shrink-0 text-primary" />
                <span className="truncate">{L.promptDemo}</span>
              </div>
              <div className="mt-5 flex items-start justify-between gap-3">
                <div>
                  <p className="font-display text-lg font-bold">{L.heroCardTitle}</p>
                  <p className="text-sm text-muted">{L.heroCardMeta}</p>
                </div>
                <Badge tone="primary">{t.app.tools.stunde}</Badge>
              </div>
              <ol className="mt-4 space-y-2.5">
                {L.heroCardPhases.map((p, i) => (
                  <li key={p.label} className="flex items-center gap-3 rounded-xl bg-bg p-3">
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full font-display text-sm font-bold",
                        i === 1 ? "bg-primary text-white" : "bg-primary-soft text-primary",
                      )}
                    >
                      {p.min}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted">{p.label}</p>
                      <p className="truncate text-sm font-medium">{p.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-muted">
                <span className="rounded-full border border-line px-3 py-1.5">{t.app.stunde.sections.differenzierung}</span>
                <span className="rounded-full border border-line px-3 py-1.5">{t.app.stunde.sections.beobachtung}</span>
                <span className="rounded-full border border-line px-3 py-1.5">{t.app.stunde.sections.hausaufgabe}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Zwei Bereiche */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">{L.spacesTitle}</h2>
          <p className="mt-3 max-w-2xl text-muted">{L.spacesText}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <div className="flex flex-col rounded-[20px] bg-accent-soft p-6 sm:p-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">{L.parentsSpaceTitle}</h3>
                <Badge tone="accentSolid">
                  {L.parentsSpaceBadge}
                </Badge>
              </div>
              <p className="mt-3 text-ink/80">{L.parentsSpaceText}</p>
              <ul className="mt-5 space-y-2">
                {L.parentsSpacePoints.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <Check aria-hidden className="mt-0.5 size-5 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <ButtonLink href={lp(lang, "/eltern/")} variant="accent">
                  {L.parentsSpaceCta}
                  <ArrowRight aria-hidden className="size-4" />
                </ButtonLink>
              </div>
            </div>
            <div id="profi" className="flex scroll-mt-24 flex-col rounded-[20px] bg-primary p-6 text-white sm:p-8">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold">{L.proSpaceTitle}</h3>
                <Badge tone="onDark">{L.proSpaceBadge}</Badge>
              </div>
              <p className="mt-3 text-white/85">{L.proSpaceText}</p>
              <ul className="mt-5 space-y-2">
                {L.proSpacePoints.map((p) => (
                  <li key={p} className="flex items-start gap-2.5">
                    <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                    {p}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                <ButtonLink href={proHref} variant="accent">
                  {L.proSpaceCta}
                  <ArrowRight aria-hidden className="size-4" />
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Funktionen */}
      <section id="funktionen" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-end [&>*]:min-w-0">
          <div>
            <h2 className="text-3xl font-bold sm:text-4xl">{L.featuresTitle}</h2>
            <p className="mt-3 text-muted">{L.featuresText}</p>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-line bg-surface p-2 pl-5">
            <Search aria-hidden className="size-5 shrink-0 text-muted" />
            <p className="min-w-0 flex-1 truncate text-sm sm:text-base">{L.promptDemo}</p>
            <span className="hidden rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white sm:inline-block">
              {t.app.dashboard.submit}
            </span>
          </div>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {L.features.map((f) => {
            const Icon = FEATURE_ICONS[f.key as keyof typeof FEATURE_ICONS] ?? Sparkles;
            return (
              <li key={f.key} className="rounded-[var(--radius-card)] border border-line bg-surface p-6">
                <span className="grid size-11 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-sm text-muted">{f.text}</p>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex items-start gap-4 rounded-[var(--radius-card)] bg-primary-soft p-6">
          <BookOpenCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-primary" />
          <div>
            <h3 className="text-lg font-semibold">{L.bridgeTitle}</h3>
            <p className="mt-1 text-sm text-ink/80">{L.bridgeText}</p>
          </div>
        </div>
      </section>

      {/* Datenschutz */}
      <section id="datenschutz" className="scroll-mt-20 border-y border-line bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex items-center gap-3">
            <ShieldCheck aria-hidden className="size-7 text-primary" />
            <h2 className="text-3xl font-bold sm:text-4xl">{L.trustTitle}</h2>
          </div>
          <p className="mt-3 max-w-2xl text-muted">{L.trustText}</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {L.trustPoints.map((p, i) => {
              const Icon = TRUST_ICONS[i] ?? ShieldCheck;
              return (
                <li key={p.title} className="rounded-[var(--radius-card)] border border-line bg-bg p-5">
                  <Icon aria-hidden className="size-6 text-primary" />
                  <h3 className="mt-3 font-semibold">{p.title}</h3>
                  <p className="mt-1.5 text-sm text-muted">{p.text}</p>
                </li>
              );
            })}
          </ul>
          <Link
            href={lp(lang, "/datenschutz/")}
            className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline underline-offset-4"
          >
            {L.trustLink}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>

      {/* Preise */}
      <section id="preise" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-20">
        <h2 className="text-3xl font-bold sm:text-4xl">{L.pricingTitle}</h2>
        <p className="mt-3 text-muted">{L.pricingText}</p>
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {L.pricingPlans.map((plan) => {
            const highlight = "highlight" in plan && plan.highlight;
            return (
              <li
                key={plan.key}
                className={cn(
                  "flex flex-col rounded-[20px] border p-6 sm:p-7",
                  highlight ? "border-primary bg-surface ring-2 ring-primary" : "border-line bg-surface",
                )}
              >
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="mt-4">
                  <span className="font-display text-4xl font-bold">{plan.price}</span>{" "}
                  <span className="text-sm text-muted">{plan.period}</span>
                </p>
                <ul className="mt-5 space-y-2 text-sm">
                  {plan.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5">
                      <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-6">
                  <ButtonLink
                    href={plan.href === "/registrieren" ? proHref : lp(lang, `${plan.href}/`)}
                    variant={plan.key === "eltern" ? "accent" : highlight ? "primary" : "secondary"}
                    className="w-full"
                  >
                    {plan.cta}
                  </ButtonLink>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-5 text-sm text-muted">{L.pricingNote}</p>
      </section>

      {/* Abschluss */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <div className="flex flex-col items-start gap-5 rounded-[20px] bg-ink p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{L.finalTitle}</h2>
            <p className="mt-2 text-white/80">{L.finalText}</p>
          </div>
          <ButtonLink href={proHref} variant="accent" size="lg" className="shrink-0">
            {proLabel}
            <ArrowRight aria-hidden className="size-4" />
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
