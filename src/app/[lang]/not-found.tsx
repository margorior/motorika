"use client";

import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";

export default function NotFound() {
  const lang = useLang();
  const t = useT();
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-start justify-center px-4 py-16">
      <Logo lang={lang} />
      <h1 className="mt-8 text-3xl font-extrabold">{t.common.notFoundTitle}</h1>
      <p className="mt-2 text-muted">{t.common.notFoundText}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href={lp(lang, "/")}>{t.common.toHome}</ButtonLink>
        <ButtonLink href={lp(lang, "/eltern/")} variant="accent">
          {t.nav.eltern}
        </ButtonLink>
      </div>
    </main>
  );
}
