"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useLang, useT } from "@/lib/i18n/client";
import {
  AGE_GROUPS,
  CATEGORIES,
  FOCUS_AREAS,
  isAgeGroup,
  isCategory,
  isFocusArea,
  type Exercise,
} from "@/lib/taxonomy";
import { cn } from "@/lib/cn";
import { ExerciseCard } from "./exercise-card";

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/ß/g, "ss");
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors",
        active
          ? "border-accent bg-accent text-accent-ink"
          : "border-line-strong bg-surface text-ink hover:border-[#d9a52f]",
      )}
    >
      {children}
    </button>
  );
}

export function ExerciseBrowser({ exercises }: { exercises: Exercise[] }) {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const age = isAgeGroup(params.get("alter")) ? params.get("alter") : null;
  const focus = isFocusArea(params.get("bereich")) ? params.get("bereich") : null;
  const category = isCategory(params.get("kategorie")) ? params.get("kategorie") : null;
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return exercises.filter((e) => {
      if (age && !e.age_groups.includes(age as Exercise["age_groups"][number])) return false;
      if (focus && !e.focus_areas.includes(focus as Exercise["focus_areas"][number])) return false;
      if (category && e.category !== category) return false;
      if (!q) return true;
      const hay = normalize(
        [e.title, e.summary, ...e.material, ...e.steps, t.taxonomy.categories[e.category]].join(" "),
      );
      return q.split(/\s+/).every((w) => hay.includes(w));
    });
  }, [exercises, age, focus, category, query, t]);

  const activeCount = [age, focus, category].filter(Boolean).length;

  const filterGroups = (
    <div className="space-y-5">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t.eltern.filterAge}</legend>
        <div className="flex flex-wrap gap-2">
          {AGE_GROUPS.map((a) => (
            <Chip key={a} active={age === a} onClick={() => setParam("alter", age === a ? null : a)}>
              {t.taxonomy.ageGroups[a]}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t.eltern.filterFocus}</legend>
        <div className="flex flex-wrap gap-2">
          {FOCUS_AREAS.map((f) => (
            <Chip
              key={f}
              active={focus === f}
              onClick={() => setParam("bereich", focus === f ? null : f)}
            >
              {t.taxonomy.focusAreas[f]}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t.eltern.filterCategory}</legend>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Chip
              key={c}
              active={category === c}
              onClick={() => setParam("kategorie", category === c ? null : c)}
            >
              {t.taxonomy.categories[c]}
            </Chip>
          ))}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor="exercise-search" className="sr-only">
            {t.eltern.searchLabel}
          </label>
          <Search
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted"
          />
          <input
            id="exercise-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setParam("q", e.target.value.trim() || null);
            }}
            placeholder={t.eltern.searchPlaceholder}
            className="min-h-12 w-full rounded-full border border-line-strong bg-surface pl-12 pr-4 text-base placeholder:text-[#7c8784] focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/20"
          />
        </div>
        <button
          type="button"
          onClick={() => setFiltersOpen((o) => !o)}
          aria-expanded={filtersOpen}
          aria-controls="exercise-filters"
          className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong bg-surface px-4 text-sm font-semibold lg:hidden"
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          <span className="sr-only sm:not-sr-only">{t.eltern.filtersTitle}</span>
          {activeCount ? (
            <span className="grid size-5 place-items-center rounded-full bg-accent text-xs">
              {activeCount}
            </span>
          ) : null}
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside
          id="exercise-filters"
          className={cn(
            "rounded-[var(--radius-card)] border border-line bg-surface p-5 lg:block lg:self-start",
            filtersOpen ? "block" : "hidden",
          )}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold">{t.eltern.filtersTitle}</h2>
            {activeCount ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  router.replace(pathname, { scroll: false });
                }}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary"
              >
                <X aria-hidden className="size-4" />
                {t.common.reset}
              </button>
            ) : null}
          </div>
          {filterGroups}
        </aside>

        <div>
          <p className="mb-4 text-sm text-muted" aria-live="polite">
            {t.eltern.resultsCount(results.length)}
          </p>
          {results.length ? (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((e) => (
                <li key={e.slug}>
                  <ExerciseCard exercise={e} lang={lang} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-[var(--radius-card)] border border-dashed border-line-strong bg-surface p-8 text-center">
              <p className="font-semibold">{t.eltern.noResults}</p>
              <p className="mt-1 text-sm text-muted">{t.eltern.noResultsHint}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
