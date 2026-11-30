import Link from "next/link";
import { Menu } from "lucide-react";
import { IS_DEMO } from "@/lib/config";
import { t } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "./logo";

const links = [
  { href: "/eltern", label: t.nav.eltern },
  { href: "/#profi", label: t.nav.profi },
  { href: "/#datenschutz", label: t.nav.trust },
  { href: "/#preise", label: t.nav.pricing },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur no-print">
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
      >
        {t.common.skipToContent}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label={t.nav.mainNav} className="hidden items-center gap-1 md:flex">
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
        <div className="hidden items-center gap-2 md:flex">
          {IS_DEMO ? (
            <ButtonLink href="/app/" size="sm">
              {t.nav.demo}
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login/" variant="ghost" size="sm">
                {t.nav.login}
              </ButtonLink>
              <ButtonLink href="/registrieren/" size="sm">
                {t.nav.register}
              </ButtonLink>
            </>
          )}
        </div>
        <details className="group relative md:hidden">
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
            <div className="mt-2 grid gap-2 border-t border-line pt-2">
              {IS_DEMO ? (
                <ButtonLink href="/app/" size="sm">
                  {t.nav.demo}
                </ButtonLink>
              ) : (
                <>
                  <ButtonLink href="/login/" variant="secondary" size="sm">
                    {t.nav.login}
                  </ButtonLink>
                  <ButtonLink href="/registrieren/" size="sm">
                    {t.nav.register}
                  </ButtonLink>
                </>
              )}
            </div>
          </div>
        </details>
      </div>
    </header>
  );
}
