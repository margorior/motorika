import type { Metadata } from "next";
import Link from "next/link";
import { BookmarkCheck, History } from "lucide-react";
import { GenerationActions } from "@/components/app/generation-actions";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { getAppContext } from "@/lib/auth";
import { listGenerations } from "@/lib/generations";
import { formatDate, t } from "@/lib/i18n";
import { spString } from "@/lib/search-params";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: t.app.verlauf.title };

const V = t.app.verlauf;

export default async function VerlaufPage({ searchParams }: PageProps<"/app/verlauf">) {
  const sp = await searchParams;
  const templatesOnly = spString(sp, "filter") === "vorlagen";
  const ctx = await getAppContext();
  const items = await listGenerations({ templatesOnly, limit: 200 });

  return (
    <>
      <PageHeader icon={<History aria-hidden className="size-5" />} title={V.title} text={V.text} />

      <div className="mb-4 flex gap-2" role="tablist">
        {[
          { href: "/app/verlauf", label: V.filterAll, active: !templatesOnly },
          { href: "/app/verlauf?filter=vorlagen", label: V.filterTemplates, active: templatesOnly },
        ].map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            role="tab"
            aria-selected={tab.active}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium",
              tab.active ? "border-primary bg-primary text-white" : "border-line-strong bg-surface hover:border-primary",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {ctx.mode === "demo" ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface p-8 text-center text-muted">
          {V.demoEmpty}
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface p-8 text-center text-muted">
          {V.empty}
        </p>
      ) : (
        <ul className="space-y-3">
          {items.map((g) => (
            <li
              key={g.id}
              className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="primary">{t.app.tools[g.kind]}</Badge>
                  {g.is_template ? (
                    <Badge tone="accent">
                      <BookmarkCheck aria-hidden className="size-3" />
                      {V.template}
                    </Badge>
                  ) : null}
                </div>
                <Link
                  href={`/app/verlauf/${g.id}`}
                  className="mt-1.5 block truncate text-base font-semibold hover:text-primary"
                >
                  {g.title || t.app.tools[g.kind]}
                </Link>
                <p className="text-xs text-muted">
                  {V.created(formatDate(g.created_at))} ·{" "}
                  {g.expires_at ? V.expires(formatDate(g.expires_at)) : V.neverExpires}
                </p>
              </div>
              <GenerationActions id={g.id} isTemplate={g.is_template} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
