"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { AppNav } from "./app-nav";

export function MobileNav({ footer }: { footer?: React.ReactNode }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-app-nav"
        aria-label={open ? t.common.close : t.common.menu}
        className="grid size-11 place-items-center rounded-full border border-line bg-surface"
      >
        {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
      </button>
      {open ? (
        <div
          id="mobile-app-nav"
          className="absolute inset-x-0 top-16 z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-surface p-4 shadow-lg"
        >
          <AppNav onNavigate={() => setOpen(false)} />
          {footer ? <div className="mt-6 border-t border-line pt-4">{footer}</div> : null}
        </div>
      ) : null}
    </div>
  );
}
