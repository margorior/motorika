import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardPrompt } from "@/components/app/dashboard-prompt";
import { TOOL_ITEMS } from "@/components/app/nav-items";
import { RequirePro } from "@/components/app/pro-gate";
import { DashboardGreeting, RecentGenerations } from "@/components/app/recent-generations";
import { IsoRoom } from "@/components/site/iso-room";
import { SoftDots } from "@/components/ui/soft-dots";
import { AI_ENABLED } from "@/lib/config";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.nav.dashboard };
}

export default async function DashboardPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  const D = t.app.dashboard;
  return (
    <RequirePro>
      <div className="space-y-10">
        {/* Kopf: Begrüßung + isometrischer Raum */}
        <section className="relative grid items-center gap-4 lg:grid-cols-[1fr_300px]">
          <SoftDots variant="hero" className="hidden sm:block" />
          <div className="relative order-2 text-center lg:order-1 lg:text-left">
            <DashboardGreeting />
            <h1 className="mt-1 text-[1.75rem] font-extrabold leading-tight sm:text-4xl">{D.title}</h1>
            <p className="mx-auto mt-2 max-w-2xl text-muted lg:mx-0">{D.text}</p>
          </div>
          <IsoRoom
            label={t.landing.illustrationAlt}
            className="relative order-1 mx-auto max-w-[260px] lg:order-2 lg:max-w-[300px]"
          />
        </section>

        <DashboardPrompt aiEnabled={AI_ENABLED} />

        <section aria-labelledby="tools-title" className="no-print">
          <h2 id="tools-title" className="mb-3 text-lg font-extrabold">
            {D.toolsTitle}
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {TOOL_ITEMS.filter((i) => i.path !== "/app").map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <Link
                    href={lp(lang, `${item.path}/`)}
                    className="group flex min-h-14 items-center gap-4 rounded-[14px] bg-surface px-4 py-3 shadow-soft transition-shadow hover:shadow-raised"
                  >
                    <Icon aria-hidden strokeWidth={1.7} className="size-[22px] shrink-0 text-ink" />
                    <span className="flex-1 text-base font-semibold">{t.app.nav[item.key]}</span>
                    <ArrowRight
                      aria-hidden
                      className="size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <RecentGenerations />
      </div>
    </RequirePro>
  );
}
