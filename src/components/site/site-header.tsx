import Link from "next/link";
import { IS_DEMO } from "@/lib/config";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader({ lang }: { lang: Locale }) {
  const t = getDictionary(lang);
  const links = [
    { href: lp(lang, "/eltern/"), label: t.nav.eltern },
    { href: lp(lang, "/#profi"), label: t.nav.profi },
    { href: lp(lang, "/#datenschutz"), label: t.nav.trust },
    { href: lp(lang, "/#preise"), label: t.nav.pricing },
  ];
  const authButtons = (variantLogin: "ghost" | "secondary") =>
    IS_DEMO ? (
      <ButtonLink href={lp(lang, "/app/")} size="sm">
        {t.nav.demo}
      </ButtonLink>
    ) : (
      <>
        <ButtonLink href={lp(lang, "/login/")} variant={variantLogin} size="sm">
          {t.nav.login}
        </ButtonLink>
        <ButtonLink href={lp(lang, "/registrieren/")} size="sm">
          {t.nav.register}
        </ButtonLink>
      </>
    );

  return (
    <header className="sticky top-0 z-30 bg-bg/85 backdrop-blur-md no-print">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
      >
        {t.common.skipToContent}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo lang={lang} />
        <nav aria-label={t.nav.mainNav} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-semibold text-subtle hover:bg-surface hover:text-ink hover:shadow-chip"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <div className="hidden items-center gap-2 lg:flex">{authButtons("ghost")}</div>
          <MobileMenu links={links} label={t.common.menu} closeLabel={t.common.close} navLabel={t.nav.mainNav}>
            {authButtons("secondary")}
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}
