"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { listGenerations, type GenerationListItem } from "@/lib/data/account";
import { formatDate, lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { useSession } from "./session-provider";

/** Begrüßung mit Anzeigename (aus dem eigenen Profil). */
export function DashboardGreeting() {
  const t = useT();
  const D = t.app.dashboard;
  const { state } = useSession();
  const name = state.mode === "user" ? (state.profile?.display_name ?? "") : "";
  return <p className="text-sm font-bold text-primary">{D.greeting(name)}</p>;
}

/** Die letzten Einträge im Verlauf (nur angemeldet). */
export function RecentGenerations() {
  const t = useT();
  const lang = useLang();
  const D = t.app.dashboard;
  const { state } = useSession();
  const userId = state.mode === "user" ? state.userId : null;
  const [items, setItems] = useState<{ userId: string; list: GenerationListItem[] } | null>(null);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    listGenerations({ limit: 5 }, t).then((res) => {
      if (active) setItems({ userId, list: res.ok ? res.data : [] });
    });
    return () => {
      active = false;
    };
  }, [userId, t]);

  if (!userId) return null;
  const list = items?.userId === userId ? items.list : null;

  return (
    <section aria-labelledby="recent-title" className="no-print">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="recent-title" className="text-lg font-extrabold">
          {D.recentTitle}
        </h2>
        <Link href={lp(lang, "/app/verlauf/")} className="inline-flex min-h-11 items-center text-sm font-bold text-primary">
          {t.app.nav.verlauf}
        </Link>
      </div>
      {list === null ? (
        <p className="text-sm text-muted">{t.common.loading}</p>
      ) : list.length ? (
        <ul className="flex flex-col gap-2.5">
          {list.map((g) => (
            <li key={g.id}>
              <Link
                href={lp(lang, `/app/verlauf/eintrag/?id=${g.id}`)}
                className="group flex min-h-14 items-center justify-between gap-3 rounded-[14px] bg-surface px-4 py-3 shadow-soft transition-shadow hover:shadow-raised"
              >
                <span className="min-w-0">
                  <span className="block truncate font-bold">{g.title || t.app.tools[g.kind]}</span>
                  <span className="text-xs text-muted">
                    {t.app.tools[g.kind]} · {formatDate(g.created_at, lang)}
                  </span>
                </span>
                <ArrowRight aria-hidden className="size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-[var(--radius-card)] bg-surface shadow-soft p-6 text-center text-sm text-muted">
          {D.recentEmpty}
        </p>
      )}
    </section>
  );
}
