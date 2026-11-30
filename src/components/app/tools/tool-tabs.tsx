"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { childrenText } from "@/lib/i18n/modules/children";
import { FREE_TOOL_PATHS } from "../nav-items";

/**
 * Reiterleiste der freien Werkzeuge (ohne Kinderprofil): Arbeitsblatt, Material,
 * Bericht, Suche nach Problem – ein Menüpunkt, vier Reiter.
 */
export function ToolTabs() {
  const T = useModule(childrenText).tools;
  const lang = useLang();
  const pathname = usePathname().replace(/^\/(de|fr)(?=\/|$)/, "").replace(/\/+$/, "");
  return (
    <div className="no-print mb-5 space-y-2">
      <nav aria-label={T.label} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FREE_TOOL_PATHS.map((path) => {
          const key = path.split("/").pop() as keyof typeof T.tabs;
          const active = pathname === path;
          return (
            <Link
              key={path}
              href={lp(lang, `${path}/`)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm transition-[background-color,box-shadow,color]",
                active ? "bg-ink font-bold text-white" : "bg-surface font-semibold text-subtle shadow-chip hover:text-ink",
              )}
            >
              {T.tabs[key]}
            </Link>
          );
        })}
      </nav>
      <p className="text-xs text-muted">{T.note}</p>
    </div>
  );
}
