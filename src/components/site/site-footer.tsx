import Link from "next/link";
import { IS_DEMO } from "@/lib/config";
import { t } from "@/lib/i18n";
import { LogoMark } from "./logo";

export function SiteFooter() {
  const year = 2026;
  return (
    <footer className="mt-auto border-t border-line bg-surface no-print">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-8" />
            <span className="font-display text-lg font-bold">{t.brand.name}</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted">{t.footer.claim}</p>
          <p className="mt-3 text-sm text-muted">{t.footer.noTracking}</p>
        </div>
        <nav aria-label={t.nav.mainNav} className="flex flex-col text-sm">
          <Link href="/eltern" className="inline-flex min-h-11 items-center hover:text-primary">
            {t.nav.eltern}
          </Link>
          <Link href="/#profi" className="inline-flex min-h-11 items-center hover:text-primary">
            {t.nav.profi}
          </Link>
          <Link href={IS_DEMO ? "/app/" : "/login/"} className="inline-flex min-h-11 items-center hover:text-primary">
            {IS_DEMO ? t.nav.demo : t.nav.login}
          </Link>
        </nav>
        <nav aria-label={t.nav.footerNav} className="flex flex-col text-sm">
          <Link href="/impressum" className="inline-flex min-h-11 items-center hover:text-primary">
            {t.nav.impressum}
          </Link>
          <Link href="/datenschutz" className="inline-flex min-h-11 items-center hover:text-primary">
            {t.nav.datenschutz}
          </Link>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-4 text-xs text-muted sm:flex-row sm:justify-between sm:px-6">
          <span>
            © {year} {t.brand.name}. {t.footer.rights}
          </span>
          <span>{t.footer.disclaimer}</span>
        </div>
      </div>
    </footer>
  );
}
