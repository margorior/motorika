import Link from "next/link";
import { IS_DEMO } from "@/lib/config";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { LanguageSwitcher } from "./language-switcher";
import { LogoMark } from "./logo";

export function SiteFooter({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const year = 2026;
  return (
    <footer className="mt-auto bg-surface shadow-[0_-1px_0_rgb(28_33_56/0.06)] no-print">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <LogoMark className="size-8" />
            <span className="text-lg font-extrabold">{t.brand.name}</span>
          </div>
          <p className="mt-3 max-w-sm text-sm text-muted">{t.footer.claim}</p>
          <p className="mt-3 text-sm text-muted">{t.footer.noTracking}</p>
          <div className="mt-3 flex items-center gap-2 text-sm text-muted">
            <span>{t.language.label}</span>
            <LanguageSwitcher />
          </div>
        </div>
        <nav aria-label={t.nav.mainNav} className="flex flex-col text-sm">
          <Link href={lp(lang, "/eltern/")} className="inline-flex min-h-11 items-center font-semibold text-subtle hover:text-primary">
            {t.nav.eltern}
          </Link>
          <Link href={lp(lang, "/#profi")} className="inline-flex min-h-11 items-center font-semibold text-subtle hover:text-primary">
            {t.nav.profi}
          </Link>
          <Link
            href={lp(lang, IS_DEMO ? "/app/" : "/login/")}
            className="inline-flex min-h-11 items-center font-semibold text-subtle hover:text-primary"
          >
            {IS_DEMO ? t.nav.demo : t.nav.login}
          </Link>
        </nav>
        <nav aria-label={t.nav.footerNav} className="flex flex-col text-sm">
          <Link href={lp(lang, "/impressum/")} className="inline-flex min-h-11 items-center font-semibold text-subtle hover:text-primary">
            {t.nav.impressum}
          </Link>
          <Link href={lp(lang, "/datenschutz/")} className="inline-flex min-h-11 items-center font-semibold text-subtle hover:text-primary">
            {t.nav.datenschutz}
          </Link>
        </nav>
      </div>
      <div className="border-t border-fill-strong">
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
