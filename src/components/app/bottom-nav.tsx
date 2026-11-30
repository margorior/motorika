"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Ellipsis, X } from "lucide-react";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/cn";
import { AppNav, isNavActive } from "./app-nav";
import { TOOL_ITEMS } from "./nav-items";

// Mobile Navigation des Profi-Bereichs (Design „Soft“): feste Leiste unten mit
// den vier wichtigsten Zielen + „Mehr“ (Blatt mit allen Punkten, Sprache, Konto).
const PRIMARY = TOOL_ITEMS.slice(0, 4);

export function BottomNav({ footer }: { footer?: React.ReactNode }) {
  const t = useT();
  const lang = useLang();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const moreActive = !PRIMARY.some((item) => isNavActive(pathname, item));

  // Blatt mit Escape schließen
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="lg:hidden no-print">
      {open ? (
        <div className="fixed inset-0 z-40 flex flex-col justify-end bg-ink/30" onClick={() => setOpen(false)}>
          <div
            id="app-more-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={t.app.nav.more}
            className="max-h-[85dvh] overflow-y-auto rounded-t-[24px] bg-surface px-4 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] pt-3 shadow-raised"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <span aria-hidden className="mx-auto h-1.5 w-12 rounded-full bg-line" />
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t.common.close}
                className="grid size-11 place-items-center rounded-full text-subtle hover:bg-bg"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
            <AppNav onNavigate={() => setOpen(false)} />
            {footer ? <div className="mt-5 border-t border-line pt-4">{footer}</div> : null}
          </div>
        </div>
      ) : null}

      <nav
        aria-label={t.nav.mainNav}
        className="fixed inset-x-0 bottom-0 z-30 bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-16px_rgb(28_33_56/0.35)] backdrop-blur"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {PRIMARY.map((item) => {
            const active = isNavActive(pathname, item);
            const Icon = item.icon;
            return (
              <li key={item.path}>
                <Link
                  href={lp(lang, `${item.path}/`)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] leading-tight",
                    active ? "font-bold text-primary" : "font-semibold text-subtle",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-8 w-12 place-items-center rounded-full transition-colors",
                      active && "bg-primary-soft",
                    )}
                  >
                    <Icon aria-hidden strokeWidth={1.9} className={cn("size-[22px]", active ? "text-coral" : "text-subtle")} />
                  </span>
                  <span className="max-w-full truncate">
                    {item.key in t.app.navShort
                      ? t.app.navShort[item.key as keyof typeof t.app.navShort]
                      : t.app.nav[item.key]}
                  </span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="app-more-sheet"
              className={cn(
                "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-1 text-[11px] leading-tight",
                moreActive ? "font-bold text-primary" : "font-semibold text-subtle",
              )}
            >
              <span className={cn("grid h-8 w-12 place-items-center rounded-full", moreActive && "bg-primary-soft")}>
                <Ellipsis aria-hidden className={cn("size-[22px]", moreActive ? "text-coral" : "text-subtle")} />
              </span>
              {t.app.nav.more}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
