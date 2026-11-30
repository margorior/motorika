"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/cn";
import { ACCOUNT_ITEMS, TOOL_ITEMS, type NavItem } from "./nav-items";

/** Aktiver Menüpunkt? (Pfad ohne Sprachpräfix und ohne Slash am Ende, trailingSlash: true) */
export function isNavActive(pathname: string, item: NavItem): boolean {
  const path = pathname.replace(/^\/(de|fr)(?=\/|$)/, "").replace(/\/+$/, "") || "/";
  const under = (base: string) => path === base || path.startsWith(`${base}/`);
  if (item.match?.some(under)) return true;
  return item.exact ? path === item.path : under(item.path);
}

function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  const t = useT();
  const lang = useLang();
  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active = isNavActive(pathname, item);
        const Icon = item.icon;
        return (
          <li key={item.path}>
            <Link
              href={lp(lang, `${item.path}/`)}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-[14px] px-3 text-[0.95rem] transition-colors",
                active ? "bg-primary-soft font-bold text-primary" : "font-semibold text-subtle hover:bg-bg hover:text-ink",
              )}
            >
              <Icon aria-hidden strokeWidth={1.8} className={cn("size-5", active ? "text-coral" : "text-muted")} />
              {t.app.nav[item.key]}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AppNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useT();
  const pathname = usePathname();
  return (
    <nav aria-label={t.nav.mainNav} className="space-y-6">
      <div>
        <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.06em] text-muted">
          {t.app.nav.groupTools}
        </p>
        <NavList items={TOOL_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      </div>
      <div>
        <p className="mb-1.5 px-3 text-xs font-bold uppercase tracking-[0.06em] text-muted">
          {t.app.nav.groupAccount}
        </p>
        <NavList items={ACCOUNT_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      </div>
    </nav>
  );
}
