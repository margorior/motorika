"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { libraryText } from "@/lib/i18n/modules/library";
import { parentsText } from "@/lib/i18n/modules/parents";
import { ExerciseCard } from "./exercise-card";
import { ChipFilter, FilterLayout, NoResults, SelectFilter, type FilterOption } from "./filter-controls";
import { CATEGORIES, isCategory, matchesText, type ExerciseCardData } from "./helpers";

type AgeBand = { id: string; min: number; max: number };

/** Übungsliste des Elternbereichs mit Suche und Filtern (Alter, Bereich, Förderziel). */
export function ParentsBrowser({
  exercises,
  domains,
  ageBands,
}: {
  exercises: ExerciseCardData[];
  domains: FilterOption[];
  ageBands: AgeBand[];
}) {
  const P = useModule(parentsText);
  const L = useModule(libraryText);
  const lang = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const band = ageBands.find((b) => b.id === params.get("alter")) ?? null;
  const domain = domains.some((d) => d.value === params.get("bereich")) ? params.get("bereich") : null;
  const categoryParam = params.get("kategorie");
  const category = isCategory(categoryParam) ? categoryParam : null;
  const [query, setQuery] = useState(params.get("q") ?? "");

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const results = useMemo(() => {
    const list = exercises.filter((e) => {
      if (band && (e.ageMin > band.max || e.ageMax < band.min)) return false;
      if (domain && !e.domains[domain]) return false;
      if (category && e.category !== category) return false;
      return matchesText(e.search, query);
    });
    if (domain) list.sort((a, b) => (b.domains[domain] ?? 0) - (a.domains[domain] ?? 0));
    return list;
  }, [exercises, band, domain, category, query]);

  const activeCount = [band, domain, category].filter(Boolean).length + (query.trim() ? 1 : 0);

  return (
    <FilterLayout
      searchId="parents-search"
      searchLabel={P.searchLabel}
      searchPlaceholder={P.searchPlaceholder}
      query={query}
      onQuery={(q) => {
        setQuery(q);
        setParam("q", q.trim() || null);
      }}
      filtersTitle={L.filtersTitle}
      resetLabel={L.reset}
      activeCount={activeCount}
      onReset={() => {
        setQuery("");
        router.replace(pathname, { scroll: false });
      }}
      filters={
        <>
          <ChipFilter
            legend={P.filterAge}
            options={ageBands.map((b) => ({ value: b.id, label: P.ageBand(b.min, b.max) }))}
            value={band?.id ?? null}
            onChange={(v) => setParam("alter", v)}
          />
          <ChipFilter
            legend={P.filterCategory}
            options={CATEGORIES.map((c) => ({ value: c, label: L.categories[c] }))}
            value={category}
            onChange={(v) => setParam("kategorie", v)}
          />
          <SelectFilter
            id="parents-domain"
            label={P.filterDomain}
            allLabel={P.allDomains}
            options={domains}
            value={domain}
            onChange={(v) => setParam("bereich", v)}
          />
        </>
      }
    >
      <p className="mb-4 text-sm font-semibold text-muted" aria-live="polite">
        {P.resultsCount(results.length)}
      </p>
      {results.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 [&>*]:min-w-0">
          {results.map((e) => (
            <li key={e.slug}>
              <ExerciseCard exercise={e} href={lp(lang, `/eltern/${e.slug}/`)} lang={lang} />
            </li>
          ))}
        </ul>
      ) : (
        <NoResults title={P.noResults} hint={P.noResultsHint} />
      )}
    </FilterLayout>
  );
}
