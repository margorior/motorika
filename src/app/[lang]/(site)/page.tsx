import Link from "next/link";
import {
  ArrowRight,
  Check,
  ClipboardList,
  Dices,
  FileText,
  Lock,
  PenLine,
  Server,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Target,
  Trash2,
  UserRound,
} from "lucide-react";
import { IsoRoom } from "@/components/site/iso-room";
import { LogoMark } from "@/components/site/logo";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { SoftDots } from "@/components/ui/soft-dots";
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
      {/* Hero: Willkommen + isometrischer Raum */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 pb-14 pt-8 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-20 [&>*]:min-w-0">
          <div className="text-center lg:text-left">
            <LogoMark className="mx-auto size-14 lg:hidden" strokeWidth={3.2} />
            <p className="mt-6 text-sm font-bold uppercase tracking-[0.08em] text-primary lg:mt-0">{L.heroEyebrow}</p>
            <h1 className="mt-3 text-[2.2rem] font-extrabold leading-[1.08] sm:text-6xl">{L.heroTitle}</h1>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted lg:mx-0">{L.heroText}</p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:items-start">
              <ButtonLink href={proHref} size="lg" className="w-full sm:w-auto">
                {proLabel}
              </ButtonLink>
              <Link
                href={lp(lang, "/eltern/")}
                className="inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap rounded-2xl px-3 text-[0.95rem] font-bold text-subtle hover:text-primary"
              >
                {L.heroCtaParents}
                <ArrowRight aria-hidden className="size-4 text-coral" />
              </Link>
            </div>
            <p className="mt-3 text-sm text-muted">{L.heroNote}</p>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <SoftDots variant="hero" />
            <IsoRoom label={L.illustrationAlt} className="relative mx-auto max-w-[440px]" />
          </div>
        </div>
      </section>

      {/* Werkzeuge: Liste wie in „Was möchtest du vorbereiten?“ + Beispiel-Stundenbild */}
      <section id="profi" className="scroll-mt-24">
        <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">{L.featuresTitle}</h2>
            <p className="mt-3 text-muted">{L.featuresText}</p>
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start [&>*]:min-w-0">
            <ul className="flex flex-col gap-3">
              {L.features.map((f) => {
                const Icon = FEATURE_ICONS[f.key as keyof typeof FEATURE_ICONS] ?? Sparkles;
                return (
                  <li key={f.key}>
                    <Link
                      href={proHref}
                      className="group flex items-center gap-4 rounded-[16px] bg-surface p-3.5 pr-4 shadow-soft transition-shadow hover:shadow-raised"
                    >
                      <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-primary-soft text-primary">
                        <Icon aria-hidden className="size-6" strokeWidth={1.8} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-bold">{f.title}</span>
                        <span className="mt-0.5 block text-sm leading-snug text-muted">{f.text}</span>
                      </span>
                      <ArrowRight aria-hidden className="size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Beispiel: fertiges Stundenbild */}
            <div className="relative">
              <SoftDots variant="center" />
              <div className="relative rounded-[20px] bg-surface p-5 shadow-raised sm:p-6">
                <div className="flex items-center gap-2 rounded-2xl bg-fill px-4 py-3 text-sm text-subtle">
                  <Sparkles aria-hidden className="size-4 shrink-0 text-coral" />
                  <span className="truncate">{L.promptDemo}</span>
                </div>
                <p className="mt-6 text-center text-[1.35rem] font-extrabold leading-tight">{L.heroCardTitle}</p>
                <p className="mt-1 text-center text-sm text-muted">{L.heroCardMeta}</p>
                <ol className="mt-5 space-y-2.5">
                  {L.heroCardPhases.map((p, i) => (
                    <li key={p.label} className="flex items-center gap-3 rounded-2xl bg-fill/70 p-3">
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full text-sm font-extrabold",
                          i === 1 ? "bg-primary text-white" : "bg-primary-soft text-primary",
                        )}
                      >
                        {p.min}′
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold uppercase tracking-[0.06em] text-muted">{p.label}</p>
                        <p className="truncate text-sm font-semibold">{p.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {[t.app.stunde.sections.differenzierung, t.app.stunde.sections.beobachtung, t.app.stunde.sections.hausaufgabe].map(
                    (s) => (
                      <Badge key={s} tone="outline">
                        {s}
                      </Badge>
                    ),
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-[16px] bg-primary-soft p-5 sm:p-6">
            <h3 className="text-sm font-extrabold text-primary">{L.bridgeTitle}</h3>
            <p className="mt-1.5 text-[0.95rem] leading-relaxed text-body">{L.bridgeText}</p>
          </div>
        </div>
      </section>

      {/* Zwei Bereiche */}
      <section className="bg-surface/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="max-w-2xl text-3xl font-extrabold sm:text-4xl">{L.spacesTitle}</h2>
          <p className="mt-3 max-w-2xl text-muted">{L.spacesText}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {[
              {
                title: L.parentsSpaceTitle,
                badge: L.parentsSpaceBadge,
                text: L.parentsSpaceText,
                points: L.parentsSpacePoints,
                href: lp(lang, "/eltern/"),
                cta: L.parentsSpaceCta,
                primary: false,
              },
              {
                title: L.proSpaceTitle,
                badge: L.proSpaceBadge,
                text: L.proSpaceText,
                points: L.proSpacePoints,
                href: proHref,
                cta: L.proSpaceCta,
                primary: true,
              },
            ].map((space) => (
              <div key={space.title} className="flex flex-col rounded-[20px] bg-surface p-6 shadow-soft sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-2xl font-extrabold">{space.title}</h3>
                  <Badge tone={space.primary ? "primary" : "neutral"}>{space.badge}</Badge>
                </div>
                <p className="mt-3 leading-relaxed text-muted">{space.text}</p>
                <ul className="mt-5 space-y-2.5">
                  {space.points.map((p) => (
                    <li key={p} className="flex items-start gap-2.5 text-[0.95rem]">
                      <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-coral" strokeWidth={2.4} />
                      {p}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-7">
                  <ButtonLink href={space.href} variant={space.primary ? "primary" : "secondary"} size={space.primary ? "lg" : "md"}>
                    {space.cta}
                    {space.primary ? null : <ArrowRight aria-hidden className="size-4 text-coral" />}
                  </ButtonLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Datenschutz */}
      <section id="datenschutz" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-[14px] bg-primary-soft text-primary">
              <ShieldCheck aria-hidden className="size-6" />
            </span>
            <h2 className="text-3xl font-extrabold sm:text-4xl">{L.trustTitle}</h2>
          </div>
          <p className="mt-3 max-w-2xl text-muted">{L.trustText}</p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {L.trustPoints.map((p, i) => {
              const Icon = TRUST_ICONS[i] ?? ShieldCheck;
              return (
                <li key={p.title} className="rounded-[18px] bg-surface p-5 shadow-soft">
                  <Icon aria-hidden className="size-6 text-coral" strokeWidth={1.8} />
                  <h3 className="mt-3 font-bold">{p.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.text}</p>
                </li>
              );
            })}
          </ul>
          <Link
            href={lp(lang, "/datenschutz/")}
            className="mt-6 inline-flex min-h-11 items-center gap-1.5 font-bold text-primary underline underline-offset-4"
          >
            {L.trustLink}
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>

      {/* Preise */}
      <section id="preise" className="scroll-mt-20 bg-surface/60">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-3xl font-extrabold sm:text-4xl">{L.pricingTitle}</h2>
          <p className="mt-3 text-muted">{L.pricingText}</p>
          <ul className="mt-10 grid gap-5 lg:grid-cols-3">
            {L.pricingPlans.map((plan) => {
              const highlight = "highlight" in plan && plan.highlight;
              return (
                <li
                  key={plan.key}
                  className={cn(
                    "flex flex-col rounded-[20px] bg-surface p-6 sm:p-7",
                    highlight ? "shadow-raised ring-2 ring-coral" : "shadow-soft",
                  )}
                >
                  <h3 className="text-xl font-extrabold">{plan.name}</h3>
                  <p className="mt-4">
                    <span className="text-4xl font-extrabold">{plan.price}</span>{" "}
                    <span className="text-sm text-muted">{plan.period}</span>
                  </p>
                  <ul className="mt-5 space-y-2 text-sm">
                    {plan.points.map((p) => (
                      <li key={p} className="flex items-start gap-2.5">
                        <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-coral" strokeWidth={2.4} />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-7">
                    <ButtonLink
                      href={plan.href === "/registrieren" ? proHref : lp(lang, `${plan.href}/`)}
                      variant={highlight ? "primary" : "secondary"}
                      size={highlight ? "lg" : "md"}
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
        </div>
      </section>

      {/* Abschluss */}
      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-[24px] bg-surface px-6 py-12 text-center shadow-raised sm:px-10">
          <SoftDots variant="center" />
          <LogoMark className="relative mx-auto size-12" />
          <h2 className="relative mt-5 text-2xl font-extrabold sm:text-3xl">{L.finalTitle}</h2>
          <p className="relative mx-auto mt-2 max-w-xl text-muted">{L.finalText}</p>
          <ButtonLink href={proHref} size="lg" className="relative mt-7">
            {proLabel}
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
