import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Fließtext-Container für Rechtstexte und lange Dokumente. */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("prose-motorika", className)}>{children}</div>;
}

/** Hervorgehobener Platzhalter wie [NAME] in Rechtstexten. */
export function Placeholder({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded bg-accent-soft px-1 font-mono text-[0.9em] text-ink">{children}</mark>
  );
}
