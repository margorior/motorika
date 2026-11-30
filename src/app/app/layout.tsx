import type { Metadata } from "next";
import { Database, FlaskConical } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/button";
import { requireAppContext } from "@/lib/auth";
import { t } from "@/lib/i18n";

export const metadata: Metadata = {
  title: { default: t.app.areaName, template: `%s · ${t.brand.name}` },
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireAppContext("/app");

  if (ctx.mode === "unconfigured") {
    return (
      <div className="flex min-h-full flex-1 flex-col">
        <header className="border-b border-line bg-surface">
          <div className="mx-auto flex h-16 max-w-5xl items-center px-4 sm:px-6">
            <Logo />
          </div>
        </header>
        <main id="inhalt" className="mx-auto w-full max-w-2xl flex-1 px-4 py-14 sm:px-6">
          <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-primary">
            <Database aria-hidden className="size-6" />
          </span>
          <h1 className="mt-4 text-3xl font-bold">{t.app.notConfiguredTitle}</h1>
          <p className="mt-3 text-muted">{t.app.notConfiguredText}</p>
          <p className="mt-4 flex items-start gap-2 rounded-[var(--radius-field)] bg-accent-soft p-4 text-sm">
            <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
            {t.app.notConfiguredDemoHint}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/">{t.common.toHome}</ButtonLink>
            <ButtonLink href="/eltern" variant="accent">
              {t.landing.parentsSpaceCta}
            </ButtonLink>
          </div>
        </main>
      </div>
    );
  }

  return (
    <AppShell demo={ctx.mode === "demo"} email={ctx.mode === "user" ? ctx.email : undefined}>
      {children}
    </AppShell>
  );
}
