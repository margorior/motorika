import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TOOL_ITEMS } from "@/components/app/nav-items";
import { DashboardPrompt } from "@/components/app/dashboard-prompt";
import { getAppContext } from "@/lib/auth";
import { hasProAccess } from "@/lib/billing";
import { isAIConfigured } from "@/lib/env";
import { listGenerations } from "@/lib/generations";
import { formatDate, t } from "@/lib/i18n";
import { RequirePro } from "@/components/app/pro-gate";

export const metadata: Metadata = { title: t.app.nav.dashboard };

export default async function DashboardPage() {
  const ctx = await getAppContext();
  const name = ctx.mode === "user" ? (ctx.profile?.display_name ?? "") : "";
  const pro = ctx.mode !== "user" || hasProAccess(ctx.profile);
  const recent = pro ? await listGenerations({ limit: 5 }) : [];
  const D = t.app.dashboard;

  return (
    <RequirePro>
      <div className="space-y-10">
        <section>
          <p className="text-sm font-semibold text-primary">{D.greeting(name)}</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{D.title}</h1>
          <p className="mt-2 max-w-2xl text-muted">{D.text}</p>
          <div className="mt-6">
            <DashboardPrompt aiEnabled={isAIConfigured()} />
          </div>
        </section>

        <section aria-labelledby="tools-title" className="no-print">
          <h2 id="tools-title" className="mb-3 text-xl font-bold">
            {D.toolsTitle}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOL_ITEMS.filter((i) => i.href !== "/app").map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex min-h-16 items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4 transition-colors hover:border-primary"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <span className="font-semibold">{item.label}</span>
                    <ArrowRight aria-hidden className="ml-auto size-4 text-muted" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {ctx.mode === "user" ? (
          <section aria-labelledby="recent-title" className="no-print">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="recent-title" className="text-xl font-bold">
                {D.recentTitle}
              </h2>
              <Link href="/app/verlauf" className="text-sm font-semibold text-primary">
                {t.app.nav.verlauf}
              </Link>
            </div>
            {recent.length ? (
              <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
                {recent.map((g) => (
                  <li key={g.id}>
                    <Link
                      href={`/app/verlauf/${g.id}`}
                      className="flex min-h-14 items-center justify-between gap-3 px-4 py-3 hover:bg-bg"
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{g.title || t.app.tools[g.kind]}</span>
                        <span className="text-xs text-muted">
                          {t.app.tools[g.kind]} · {formatDate(g.created_at)}
                        </span>
                      </span>
                      <ArrowRight aria-hidden className="size-4 shrink-0 text-muted" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface p-6 text-center text-sm text-muted">
                {D.recentEmpty}
              </p>
            )}
          </section>
        ) : null}
      </div>
    </RequirePro>
  );
}
