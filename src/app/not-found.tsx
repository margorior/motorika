import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/site/logo";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-start justify-center px-4 py-16">
      <Logo />
      <h1 className="mt-8 text-3xl font-bold">{t.common.notFoundTitle}</h1>
      <p className="mt-2 text-muted">{t.common.notFoundText}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink href="/">{t.common.toHome}</ButtonLink>
        <ButtonLink href="/eltern" variant="accent">
          {t.nav.eltern}
        </ButtonLink>
      </div>
    </main>
  );
}
