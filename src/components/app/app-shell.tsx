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
import { MobileNav } from "./mobile-nav";

function AccountBox({ email, demo }: { email?: string; demo: boolean }) {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  if (demo) {
    return (
      <p className="flex items-center gap-2 px-3 text-sm text-muted">
        <FlaskConical aria-hidden className="size-4" />
        {t.app.demoLabel}
      </p>
    );
  }
  return (
    <div className="space-y-2 px-1">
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
        className="flex min-h-11 w-full items-center gap-3 rounded-xl px-2 text-[0.95rem] font-medium text-ink hover:bg-bg"
      >
        <LogOut aria-hidden className="size-5 text-muted" />
        {t.auth.logout}
      </button>
    </div>
  );
}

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
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-3 text-sm text-muted">
        <span>{t.language.label}</span>
        <LanguageSwitcher />
      </div>
      <AccountBox email={email} demo={demo} />
    </div>
  );
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur no-print">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Logo lang={lang} href={lp(lang, "/app/")} />
            <span className="hidden rounded-full bg-primary-soft px-2.5 py-1 text-xs font-semibold text-primary-hover sm:inline">
              {t.app.areaName}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden sm:flex lg:hidden" />
            <MobileNav footer={account} />
          </div>
        </div>
      </header>
      {demo ? (
        <div role="status" className="border-b border-[#f3d99a] bg-accent-soft px-4 py-2 text-center text-sm font-medium no-print">
          {t.app.demoBanner}
        </div>
      ) : null}
      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-line bg-surface no-print lg:block">
          <div className="sticky top-16 flex max-h-[calc(100dvh-4rem)] flex-col gap-6 overflow-y-auto p-4">
            <AppNav />
            <div className="mt-auto border-t border-line pt-4">{account}</div>
          </div>
        </aside>
        <main id="inhalt" className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 print:p-0">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
