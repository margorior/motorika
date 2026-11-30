import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { SoftDots } from "./soft-dots";

/**
 * Seitenkopf im Design „Soft“: Icon-Kachel (Koralle hell), Titel 800,
 * optional Zurück-Pfeil (mobil wichtig) und dekorative Punkte.
 */
export function PageHeader({
  title,
  text,
  icon,
  actions,
  backHref,
  backLabel,
}: {
  title: ReactNode;
  text?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <div className="relative mb-6 flex flex-col gap-4 no-print sm:flex-row sm:items-start sm:justify-between">
      <SoftDots variant="header" />
      <div className="flex items-start gap-3">
        {backHref ? (
          <Link
            href={backHref}
            aria-label={backLabel}
            className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-surface hover:shadow-chip lg:hidden"
          >
            <ChevronLeft aria-hidden className="size-6" />
          </Link>
        ) : null}
        {icon ? (
          <span className="mt-0.5 hidden size-12 shrink-0 place-items-center rounded-[14px] bg-primary-soft text-primary sm:grid">
            {icon}
          </span>
        ) : null}
        <div className="min-w-0 pt-1.5 sm:pt-0">
          <h1 className="text-[1.6rem] font-extrabold leading-tight sm:text-[1.9rem]">{title}</h1>
          {text ? <p className="mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-muted">{text}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}
