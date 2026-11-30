"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/cn";
import { ACCOUNT_ITEMS, TOOL_ITEMS, type NavItem } from "./nav-items";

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
  // Pfad ohne Sprachpräfix und ohne abschließenden Slash (trailingSlash: true)
  const path = pathname.replace(/^\/(de|fr)(?=\/|$)/, "").replace(/\/+$/, "") || "/";
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        const active = item.exact ? path === item.path : path === item.path || path.startsWith(`${item.path}/`);
        const Icon = item.icon;
        return (
          <li key={item.path}>
            <Link
              href={lp(lang, `${item.path}/`)}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium transition-colors",
                active ? "bg-primary-soft text-primary-hover" : "text-ink hover:bg-bg",
              )}
            >
              <Icon aria-hidden className={cn("size-5", active ? "text-primary" : "text-muted")} />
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
        <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-muted">
          {t.app.nav.groupTools}
        </p>
        <NavList items={TOOL_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      </div>
      <div>
        <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-muted">
          {t.app.nav.groupAccount}
        </p>
        <NavList items={ACCOUNT_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      </div>
    </nav>
  );
}
