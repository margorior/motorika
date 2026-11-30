"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { DOMAIN_LEXICON, matchAll, PROBLEM_LEXICON } from "@/lib/engine/lexicon";
import { normalize } from "@/lib/engine/text";
import { lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { libraryText } from "@/lib/i18n/modules/library";
import type { Library } from "@/lib/library/types";
import { useLibrary } from "@/lib/library/use-library";
import { ExerciseCard } from "./exercise-card";
import { ChipFilter, FilterLayout, NoResults, SelectFilter } from "./filter-controls";
import {
  CATEGORIES,
  isCategory,
  labelOf,
  matchesText,
  problemScore,
  PROBLEM_MIN_SCORE,
  toCardData,
} from "./helpers";

const FILTER_KEYS = ["domain", "problem", "age", "phase", "place", "material", "setting", "cat"] as const;
const AGES = Array.from({ length: 10 }, (_, i) => i + 3);

/** Übungsbibliothek des Profi-Bereichs (129 Übungen, Filter in der URL). */
export function LibraryBrowser() {
  const lib = useLibrary();
  const T = useModule(libraryText);
  if (!lib) {
    return (
      <div className="flex items-center gap-3 rounded-[var(--radius-card)] bg-surface p-6 shadow-soft" role="status">
        <LoaderCircle aria-hidden className="size-5 animate-spin text-primary" />
        <span className="text-muted">{T.loading}</span>
      </div>
    );
  }
  return <Browser lib={lib} />;
}

function Browser({ lib }: { lib: Library }) {
  const T = useModule(libraryText);
  const lang = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { taxonomy } = lib;

  const pick = (key: string, valid: (v: string) => boolean) => {
    const v = params.get(key);
    return v && valid(v) ? v : null;
  };
  const domain = pick("domain", (v) => taxonomy.domains.some((d) => d.id === v));
  const problemId = pick("problem", (v) => taxonomy.problems.some((p) => p.id === v));
  const ageRaw = Number.parseInt(params.get("age") ?? "", 10);
  const age = AGES.includes(ageRaw) ? ageRaw : null;
  const phase = pick("phase", (v) => taxonomy.phases.some((p) => p.id === v));
  const place = pick("place", (v) => taxonomy.places.some((p) => p.id === v));
  const material = pick("material", (v) => taxonomy.materials.some((m) => m.id === v));
  const setting = pick("setting", (v) => taxonomy.settings.some((s) => s.id === v));
  const cat = pick("cat", isCategory);
  const [query, setQuery] = useState(params.get("q") ?? "");

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const cards = useMemo(
    () =>
      lib.exercises
        .map((ex) => ({ ex, card: toCardData(ex, taxonomy) }))
        .sort((a, b) => a.ex.title.localeCompare(b.ex.title, lib.lang)),
    [lib, taxonomy],
  );

  // Fachbegriffe und Synonyme in der Suche erkennen (DE/FR)
  const recognized = useMemo(() => {
    const q = normalize(query);
    if (q.length < 3) return { problems: [] as string[], domains: [] as string[] };
    return { problems: matchAll(q, PROBLEM_LEXICON), domains: matchAll(q, DOMAIN_LEXICON) };
  }, [query]);

  const results = useMemo(() => {
    const problem = problemId ? taxonomy.problems.find((p) => p.id === problemId) : undefined;
    const synProblems = recognized.problems
      .map((id) => taxonomy.problems.find((p) => p.id === id))
      .filter((p): p is NonNullable<typeof p> => Boolean(p));
    const list = cards.filter(({ ex, card }) => {
      if (domain && !ex.domains[domain]) return false;
      if (problem && problemScore(ex, problem) < PROBLEM_MIN_SCORE) return false;
      if (age !== null && (ex.ageMin > age || ex.ageMax < age)) return false;
      if (phase && !ex.phases.includes(phase as (typeof ex.phases)[number])) return false;
      if (place && !ex.places.includes(place as (typeof ex.places)[number])) return false;
      if (setting && !ex.settings.includes(setting as (typeof ex.settings)[number])) return false;
      if (material && !ex.material.includes(material)) return false;
      if (cat && card.category !== cat) return false;
      if (!query.trim()) return true;
      if (matchesText(card.search, query)) return true;
      if (synProblems.some((p) => problemScore(ex, p) >= PROBLEM_MIN_SCORE)) return true;
      return recognized.domains.some((d) => (ex.domains[d] ?? 0) >= 2);
    });
    if (problem) return [...list].sort((a, b) => problemScore(b.ex, problem) - problemScore(a.ex, problem));
    if (domain) return [...list].sort((a, b) => (b.ex.domains[domain] ?? 0) - (a.ex.domains[domain] ?? 0));
    return list;
  }, [cards, taxonomy, domain, problemId, age, phase, place, setting, material, cat, query, recognized]);

  const activeCount =
    [domain, problemId, age, phase, place, material, setting, cat].filter((v) => v !== null).length + (query.trim() ? 1 : 0);
  const recognizedLabels = [
    ...recognized.problems.map((id) => labelOf(taxonomy.problems, id)),
    ...recognized.domains.map((id) => labelOf(taxonomy.domains, id)),
  ];
  const byLabel = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, lib.lang);
  const toOptions = (list: { id: string; label: string }[]) => list.map((x) => ({ value: x.id, label: x.label }));

  return (
    <FilterLayout
      searchId="library-search"
      searchLabel={T.searchLabel}
      searchPlaceholder={T.searchPlaceholder}
      searchHint={T.searchHint}
      query={query}
      onQuery={(q) => {
        setQuery(q);
        setParam("q", q.trim() || null);
      }}
      filtersTitle={T.filtersTitle}
      resetLabel={T.reset}
      activeCount={activeCount}
      onReset={() => {
        setQuery("");
        const next = new URLSearchParams(params.toString());
        for (const k of [...FILTER_KEYS, "q"]) next.delete(k);
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      }}
      filters={
        <>
          <ChipFilter
            legend={T.filters.category}
            options={CATEGORIES.map((c) => ({ value: c, label: T.categories[c] }))}
            value={cat}
            onChange={(v) => setParam("cat", v)}
          />
          <SelectFilter
            id="lib-domain"
            label={T.filters.domain}
            allLabel={T.all}
            options={toOptions([...taxonomy.domains].sort(byLabel))}
            value={domain}
            onChange={(v) => setParam("domain", v)}
          />
          <SelectFilter
            id="lib-problem"
            label={T.filters.problem}
            allLabel={T.all}
            options={toOptions([...taxonomy.problems].sort(byLabel))}
            value={problemId}
            onChange={(v) => setParam("problem", v)}
          />
          <SelectFilter
            id="lib-age"
            label={T.filters.age}
            allLabel={T.all}
            options={AGES.map((a) => ({ value: String(a), label: T.ageOption(a) }))}
            value={age === null ? null : String(age)}
            onChange={(v) => setParam("age", v)}
          />
          <ChipFilter
            legend={T.filters.phase}
            options={toOptions(taxonomy.phases)}
            value={phase}
            onChange={(v) => setParam("phase", v)}
          />
          <ChipFilter
            legend={T.filters.place}
            options={toOptions(taxonomy.places)}
            value={place}
            onChange={(v) => setParam("place", v)}
          />
          <ChipFilter
            legend={T.filters.setting}
            options={toOptions(taxonomy.settings)}
            value={setting}
            onChange={(v) => setParam("setting", v)}
          />
          <SelectFilter
            id="lib-material"
            label={T.filters.material}
            allLabel={T.all}
            options={[
              { value: "ohne", label: T.noMaterialOption },
              ...toOptions(taxonomy.materials.filter((m) => m.id !== "ohne").sort(byLabel)),
            ]}
            value={material}
            onChange={(v) => setParam("material", v)}
          />
        </>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-sm font-semibold text-muted" aria-live="polite">
          {T.resultsCount(results.length)}
        </p>
        {recognizedLabels.length ? (
          <p className="rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
            {T.synonymsMatched(recognizedLabels.join(" · "))}
          </p>
        ) : null}
      </div>
      {results.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3 [&>*]:min-w-0">
          {results.map(({ card }) => (
            <li key={card.slug}>
              <ExerciseCard exercise={card} href={lp(lang, `/app/bibliothek/${card.slug}/`)} lang={lang} />
            </li>
          ))}
        </ul>
      ) : (
        <NoResults title={T.noResults} hint={T.noResultsHint} />
      )}
    </FilterLayout>
  );
}
