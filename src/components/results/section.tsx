import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function ResultSection({
  title,
  children,
  className,
}: {
  title: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("break-inside-avoid", className)}>
      <h3 className="mb-2 text-lg font-bold text-ink">{title}</h3>
      {children}
    </section>
  );
}

export function BulletList({ items, className }: { items: string[]; className?: string }) {
  if (!items.length) return null;
  return (
    <ul className={cn("list-disc space-y-1 pl-5 marker:text-primary", className)}>
      {items.map((it, i) => (
        <li key={`${i}-${it.slice(0, 24)}`}>{it}</li>
      ))}
    </ul>
  );
}

/** Rahmen eines Ergebnisdokuments – auf dem Bildschirm Karte, im Druck schlicht. */
export function ResultDocument({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="print-doc print-reset rounded-[var(--radius-card)] border border-line bg-surface p-5 sm:p-8">
      <header className="mb-6 border-b border-line pb-4">
        <h2 className="text-2xl font-bold sm:text-[1.7rem]">{title}</h2>
        {subtitle ? <div className="mt-1.5 text-muted">{subtitle}</div> : null}
      </header>
      <div className="space-y-7">{children}</div>
    </article>
  );
}
