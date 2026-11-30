"use client";

import { useState, type ReactNode } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ChipButton, Select } from "@/components/ui/form";
import { cn } from "@/lib/cn";

export type FilterOption = { value: string; label: string };

/** Einfachauswahl als Chips (erneutes Antippen hebt die Auswahl auf). */
export function ChipFilter({
  legend,
  options,
  value,
  onChange,
}: {
  legend: string;
  options: FilterOption[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <ChipButton key={o.value} active={value === o.value} onClick={() => onChange(value === o.value ? null : o.value)}>
            {o.label}
          </ChipButton>
        ))}
      </div>
    </fieldset>
  );
}

/** Auswahlliste mit „Alle“-Eintrag. */
export function SelectFilter({
  id,
  label,
  allLabel,
  options,
  value,
  onChange,
}: {
  id: string;
  label: string;
  allLabel: string;
  options: FilterOption[];
  value: string | null;
  onChange: (value: string | null) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-ink">
        {label}
      </label>
      <Select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
    </div>
  );
}

/**
 * Suchfeld + Filterspalte (mobil ein-/ausklappbar) + Ergebnisbereich.
 * Gemeinsames Gerüst für Bibliothek und Elternbereich.
 */
export function FilterLayout({
  searchId,
  searchLabel,
  searchPlaceholder,
  query,
  onQuery,
  searchHint,
  filtersTitle,
  resetLabel,
  activeCount,
  onReset,
  filters,
  children,
}: {
  searchId: string;
  searchLabel: string;
  searchPlaceholder: string;
  query: string;
  onQuery: (q: string) => void;
  searchHint?: ReactNode;
  filtersTitle: string;
  resetLabel: string;
  activeCount: number;
  onReset: () => void;
  filters: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `${searchId}-filters`;
  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor={searchId} className="sr-only">
            {searchLabel}
          </label>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-coral" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-describedby={searchHint ? `${searchId}-hint` : undefined}
            className="min-h-14 w-full rounded-2xl bg-surface pl-12 pr-4 text-base font-semibold shadow-soft placeholder:font-normal placeholder:text-muted focus:outline-none focus:ring-4 focus:ring-coral/20"
          />
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="inline-flex min-h-14 items-center gap-2 rounded-2xl bg-surface px-4 text-sm font-bold shadow-soft lg:hidden"
        >
          <SlidersHorizontal aria-hidden className="size-5 text-coral" />
          <span className="sr-only sm:not-sr-only">{filtersTitle}</span>
          {activeCount ? (
            <span className="grid size-5 place-items-center rounded-full bg-primary-soft text-xs text-primary">
              {activeCount}
            </span>
          ) : null}
        </button>
      </div>
      {searchHint ? (
        <p id={`${searchId}-hint`} className="mt-2 text-xs leading-relaxed text-muted">
          {searchHint}
        </p>
      ) : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr] [&>*]:min-w-0">
        <aside
          id={panelId}
          aria-label={filtersTitle}
          className={cn("rounded-[var(--radius-card)] bg-surface p-5 shadow-soft lg:block lg:self-start", open ? "block" : "hidden")}
        >
          <div className="mb-4 flex min-h-11 items-center justify-between gap-2">
            <h2 className="text-base font-extrabold">{filtersTitle}</h2>
            {activeCount ? (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-sm font-bold text-primary hover:bg-primary-soft"
              >
                <X aria-hidden className="size-4" />
                {resetLabel}
              </button>
            ) : null}
          </div>
          <div className="space-y-5">{filters}</div>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}

/** Leerer Zustand für Ergebnislisten. */
export function NoResults({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="rounded-[var(--radius-card)] bg-surface p-8 text-center shadow-soft">
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted">{hint}</p>
    </div>
  );
}
