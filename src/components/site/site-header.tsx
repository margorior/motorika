import Link from "next/link";
import { Menu } from "lucide-react";
import { IS_DEMO } from "@/lib/config";
import { getDictionary, lp, type Locale } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";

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
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur no-print">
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
              className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium text-ink hover:bg-primary-soft hover:text-primary-hover"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageSwitcher />
          <div className="hidden items-center gap-2 lg:flex">{authButtons("ghost")}</div>
          <details className="group relative lg:hidden">
            <summary
              className="grid size-11 cursor-pointer list-none place-items-center rounded-full border border-line bg-surface [&::-webkit-details-marker]:hidden"
              aria-label={t.common.menu}
            >
              <Menu aria-hidden className="size-5" />
            </summary>
            <div className="absolute right-0 top-13 w-64 rounded-2xl border border-line bg-surface p-2 shadow-lg">
              <nav aria-label={t.nav.mainNav} className="flex flex-col">
                {links.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="flex min-h-11 items-center rounded-xl px-3 text-[0.95rem] font-medium hover:bg-primary-soft"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-2 grid gap-2 border-t border-line pt-2">{authButtons("secondary")}</div>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
