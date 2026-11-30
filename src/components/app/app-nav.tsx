"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { ACCOUNT_ITEMS, TOOL_ITEMS, type NavItem } from "./nav-items";

const N = t.app.nav;

function NavList({
  items,
  pathname,
  onNavigate,
}: {
  items: NavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => {
        // trailingSlash: true → Pfade enden auf „/“
        const path = pathname.replace(/\/+$/, "") || "/";
        const active = item.exact ? path === item.href : path === item.href || path.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.95rem] font-medium transition-colors",
                active ? "bg-primary-soft text-primary-hover" : "text-ink hover:bg-bg",
              )}
            >
              <Icon aria-hidden className={cn("size-5", active ? "text-primary" : "text-muted")} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AppNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label={t.nav.mainNav} className="space-y-6">
      <div>
        <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-muted">
          {N.groupTools}
        </p>
        <NavList items={TOOL_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      </div>
      <div>
        <p className="mb-1.5 px-3 text-xs font-semibold uppercase tracking-wide text-muted">
          {N.groupAccount}
        </p>
        <NavList items={ACCOUNT_ITEMS} pathname={pathname} onNavigate={onNavigate} />
      </div>
    </nav>
  );
}
