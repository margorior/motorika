"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listGenerations, type GenerationListItem } from "@/lib/data/account";
import { formatDate, t } from "@/lib/i18n";
import { useSession } from "./session-provider";

const D = t.app.dashboard;

/** Begrüßung mit Anzeigename (aus dem eigenen Profil). */
export function DashboardGreeting() {
  const { state } = useSession();
  const name = state.mode === "user" ? (state.profile?.display_name ?? "") : "";
  return <p className="text-sm font-semibold text-primary">{D.greeting(name)}</p>;
}

/** Die letzten Einträge im Verlauf (nur angemeldet). */
export function RecentGenerations() {
  const { state } = useSession();
  const userId = state.mode === "user" ? state.userId : null;
  const [items, setItems] = useState<{ userId: string; list: GenerationListItem[] } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    listGenerations({ limit: 5 }).then((res) => {
      if (active) setItems({ userId, list: res.ok ? res.data : [] });
    });
    return () => {
      active = false;
    };
  }, [userId]);

  if (!userId) return null;
  const list = items?.userId === userId ? items.list : null;

  return (
    <section aria-labelledby="recent-title" className="no-print">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="recent-title" className="text-xl font-bold">
          {D.recentTitle}
        </h2>
        <Link href="/app/verlauf/" className="text-sm font-semibold text-primary">
          {t.app.nav.verlauf}
        </Link>
      </div>
      {list === null ? (
        <p className="text-sm text-muted">{t.common.loading}</p>
      ) : list.length ? (
        <ul className="divide-y divide-line rounded-[var(--radius-card)] border border-line bg-surface">
          {list.map((g) => (
            <li key={g.id}>
              <Link
                href={`/app/verlauf/eintrag/?id=${g.id}`}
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
  );
}
