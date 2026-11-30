import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DashboardPrompt } from "@/components/app/dashboard-prompt";
import { TOOL_ITEMS } from "@/components/app/nav-items";
import { RequirePro } from "@/components/app/pro-gate";
import { DashboardGreeting, RecentGenerations } from "@/components/app/recent-generations";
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
        <section>
          <DashboardGreeting />
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{D.title}</h1>
          <p className="mt-2 max-w-2xl text-muted">{D.text}</p>
          <div className="mt-6">
            <DashboardPrompt aiEnabled={AI_ENABLED} />
          </div>
        </section>

        <section aria-labelledby="tools-title" className="no-print">
          <h2 id="tools-title" className="mb-3 text-xl font-bold">
            {D.toolsTitle}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_ITEMS.filter((i) => i.path !== "/app").map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.path}>
                  <Link
                    href={lp(lang, `${item.path}/`)}
                    className="flex min-h-16 items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4 transition-colors hover:border-primary"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <span className="font-semibold">{t.app.nav[item.key]}</span>
                    <ArrowRight aria-hidden className="ml-auto size-4 text-muted" />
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
