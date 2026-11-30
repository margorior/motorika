"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

/**
 * Menü der öffentlichen Seiten auf kleinen Bildschirmen. Schließt sich bei
 * einem Klick/Tipp außerhalb, mit Escape, nach der Auswahl eines Links und
 * beim Seitenwechsel.
 */
export function MobileMenu({
  links,
  label,
  closeLabel,
  navLabel,
  children,
}: {
  links: { href: string; label: string }[];
  label: string;
  closeLabel: string;
  navLabel: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);

  // Seitenwechsel: Menü schließen (Zustand beim Rendern abgleichen, ohne Effekt)
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? closeLabel : label}
        className="grid size-11 place-items-center rounded-full bg-surface shadow-soft"
      >
        {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
      </button>
      {open ? (
        <div id={panelId} className="absolute right-0 top-13 w-64 rounded-2xl bg-surface p-2 shadow-raised">
          <nav aria-label={navLabel} className="flex flex-col">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-xl px-3 text-[0.95rem] font-semibold hover:bg-primary-soft hover:text-primary"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          {children ? (
            <div className="mt-2 grid gap-2 border-t border-line pt-3" onClick={() => setOpen(false)}>
              {children}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
