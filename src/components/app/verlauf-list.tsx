"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BookmarkCheck } from "lucide-react";
import { listGenerations, type GenerationListItem } from "@/lib/data/account";
import { formatDate, lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/cn";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { GenerationActions } from "./generation-actions";
import { useSession } from "./session-provider";

function Empty({ text }: { text: string }) {
  return (
    <p className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface p-8 text-center text-muted">
      {text}
    </p>
  );
}

export function VerlaufList() {
  const t = useT();
  const lang = useLang();
  const V = t.app.verlauf;
  const { state } = useSession();
  const sp = useSearchParams();
  const templatesOnly = sp.get("filter") === "vorlagen";
  const userId = state.mode === "user" ? state.userId : null;
  const key = `${userId}-${templatesOnly}`;

  const [version, setVersion] = useState(0);
  const [data, setData] = useState<{ key: string; list: GenerationListItem[]; error: string | null } | null>(null);
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    listGenerations({ templatesOnly, limit: 200 }, t).then((res) => {
      if (!active) return;
      setData(res.ok ? { key, list: res.data, error: null } : { key, list: [], error: res.error });
    });
    return () => {
      active = false;
    };
  }, [userId, templatesOnly, key, version, t]);

  const tabs = (
    <div className="mb-4 flex gap-2" role="tablist">
      {[
        { href: lp(lang, "/app/verlauf/"), label: V.filterAll, active: !templatesOnly },
        { href: lp(lang, "/app/verlauf/?filter=vorlagen"), label: V.filterTemplates, active: templatesOnly },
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
  );

  if (state.mode === "demo") {
    return (
      <>
        {tabs}
        <Empty text={V.demoEmpty} />
      </>
    );
  }

  const current = data?.key === key ? data : null;
  return (
    <>
      {tabs}
      {!current ? (
        <p className="text-muted">{t.common.loading}</p>
      ) : current.error ? (
        <Alert tone="error">{current.error}</Alert>
      ) : current.list.length === 0 ? (
        <Empty text={V.empty} />
      ) : (
        <ul className="space-y-3">
          {current.list.map((g) => (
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
                  href={lp(lang, `/app/verlauf/eintrag/?id=${g.id}`)}
                  className="mt-1.5 block truncate text-base font-semibold hover:text-primary"
                >
                  {g.title || t.app.tools[g.kind]}
                </Link>
                <p className="text-xs text-muted">
                  {V.created(formatDate(g.created_at, lang))} ·{" "}
                  {g.expires_at ? V.expires(formatDate(g.expires_at, lang)) : V.neverExpires}
                </p>
              </div>
              <GenerationActions id={g.id} isTemplate={g.is_template} onChanged={reload} onDeleted={reload} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
