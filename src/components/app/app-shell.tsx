"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { FlaskConical, LogOut } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { Logo } from "@/components/site/logo";
import { AppNav } from "./app-nav";
import { BottomNav } from "./bottom-nav";

function AccountBox({ email, demo }: { email?: string; demo: boolean }) {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  if (demo) {
    return (
      <p className="flex items-center gap-2 px-3 text-sm font-semibold text-muted">
        <FlaskConical aria-hidden className="size-4 text-coral" />
        {t.app.demoLabel}
      </p>
    );
  }
  return (
    <div className="space-y-1 px-1">
      {email ? (
        <p className="truncate px-2 text-sm text-muted" title={email}>
          {email}
        </p>
      ) : null}
      <button
        type="button"
        onClick={async () => {
          await getSupabase()?.auth.signOut();
          router.replace(lp(lang, "/"));
        }}
        className="flex min-h-11 w-full items-center gap-3 rounded-[14px] px-2 text-[0.95rem] font-semibold text-subtle hover:bg-bg hover:text-ink"
      >
        <LogOut aria-hidden className="size-5 text-muted" />
        {t.auth.logout}
      </button>
    </div>
  );
}

/**
 * Rahmen des Profi-Bereichs im Design „Soft“:
 * - Desktop: weiße Seitenleiste links, Inhalt mit max. Breite.
 * - Mobil: schlanke Kopfzeile + feste Navigationsleiste unten.
 */
export function AppShell({
  children,
  email,
  demo,
}: {
  children: ReactNode;
  email?: string;
  demo: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const account = (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2 px-3">
        <span className="text-sm font-semibold text-muted">{t.language.label}</span>
        <LanguageSwitcher />
      </div>
      <AccountBox email={email} demo={demo} />
    </div>
  );

  return (
    <div className="flex min-h-full flex-1 flex-col">
      {/* Mobile Kopfzeile */}
      <header className="sticky top-0 z-30 bg-bg/90 backdrop-blur-md no-print lg:hidden">
        <div className="flex h-16 items-center justify-between gap-3 px-4">
          <Logo lang={lang} href={lp(lang, "/app/")} />
          <LanguageSwitcher />
        </div>
      </header>

      <div className="flex flex-1">
        <aside className="hidden w-[272px] shrink-0 bg-surface shadow-[1px_0_0_rgb(28_33_56/0.06)] no-print lg:block">
          <div className="sticky top-0 flex h-dvh flex-col gap-6 overflow-y-auto p-4">
            <div className="flex items-center justify-between px-1 pt-1">
              <Logo lang={lang} href={lp(lang, "/app/")} />
              <span className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-bold text-primary">
                {t.app.areaName}
              </span>
            </div>
            <AppNav />
            <div className="mt-auto border-t border-line pt-4">{account}</div>
          </div>
        </aside>

        <main
          id="inhalt"
          className="min-w-0 flex-1 px-4 pb-28 pt-4 sm:px-6 sm:pt-6 lg:px-10 lg:pb-12 lg:pt-10 print:p-0"
        >
          <div className="mx-auto max-w-5xl">
            {demo ? (
              <div
                role="status"
                className="mb-6 flex items-start gap-2.5 rounded-2xl bg-warn-soft px-4 py-3 text-sm font-semibold text-warn-ink no-print"
              >
                <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
                {t.app.demoBanner}
              </div>
            ) : null}
            {children}
          </div>
        </main>
      </div>

      <BottomNav footer={account} />
    </div>
  );
}
