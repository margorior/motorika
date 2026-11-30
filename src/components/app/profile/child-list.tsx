"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { deleteProfile, listProfiles, type SavedProfile } from "@/lib/data/profiles";
import { formatDate, lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { childrenText } from "@/lib/i18n/modules/children";
import { profileText } from "@/lib/i18n/modules/profile";
import { useLibrary } from "@/lib/library/use-library";
import { ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/form";

type Sort = "recent" | "name" | "age";
const SORTS: Sort[] = ["recent", "name", "age"];
const PAGE = 30;

/** Vergleich ohne Groß-/Kleinschreibung, Akzente und Punkte („l.m.“ findet „L.M.“ und „LM“). */
function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[.\-]/g, "");
}

/** Startseite des Profi-Bereichs: Liste aller Kinder mit Suche und Sortierung. */
export function ChildList() {
  const C = useModule(childrenText).list;
  const P = useModule(profileText);
  const S = P.saved;
  const lang = useLang();
  const lib = useLibrary();
  const searchId = useId();
  const [list, setList] = useState<SavedProfile[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("recent");
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    let active = true;
    listProfiles().then((res) => {
      if (!active) return;
      setFailed(!res.ok);
      setList(res.ok ? res.data : []);
    });
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(() => {
    const problemLabel = (id: string) => lib?.taxonomy.problems.find((p) => p.id === id)?.label ?? "";
    const domainLabel = (id: string) => lib?.taxonomy.domains.find((d) => d.id === id)?.label ?? "";
    return (list ?? []).map((p) => {
      const main = p.profile.mainProblem ?? p.profile.problems[0] ?? null;
      const problems = [main, ...p.profile.problems.filter((x) => x !== main)]
        .filter((x): x is string => Boolean(x))
        .map(problemLabel)
        .filter(Boolean);
      const goals = p.profile.goals.map((g) => domainLabel(g.domain)).filter(Boolean);
      return {
        p,
        problems,
        haystack: fold([p.pseudonym, String(p.profile.ageYears), P.child.years(p.profile.ageYears), ...problems, ...goals].join(" ")),
      };
    });
  }, [list, lib, P]);

  const filtered = useMemo(() => {
    const words = fold(query).split(/\s+/).filter(Boolean);
    const out = words.length ? rows.filter((r) => words.every((w) => r.haystack.includes(w))) : [...rows];
    if (sort === "name") out.sort((a, b) => a.p.pseudonym.localeCompare(b.p.pseudonym, lang) || a.p.profile.ageYears - b.p.profile.ageYears);
    else if (sort === "age") out.sort((a, b) => a.p.profile.ageYears - b.p.profile.ageYears || a.p.pseudonym.localeCompare(b.p.pseudonym, lang));
    else out.sort((a, b) => b.p.updatedAt.localeCompare(a.p.updatedAt));
    return out;
  }, [rows, query, sort, lang]);

  const remove = (p: SavedProfile) => {
    if (!window.confirm(S.confirm(p.pseudonym))) return;
    deleteProfile(p.id).then((ok) => {
      if (ok) setList((l) => (l ?? []).filter((x) => x.id !== p.id));
    });
  };

  const total = rows.length;
  const visible = filtered.slice(0, shown);
  const newHref = lp(lang, "/app/profil/?new=1");

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[1.75rem] font-extrabold leading-tight sm:text-4xl">{C.title}</h1>
          <p className="mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed text-muted">{C.text}</p>
        </div>
        <ButtonLink href={newHref} size="lg" className="shrink-0 self-start">
          <Plus aria-hidden className="size-5" />
          {C.add}
        </ButtonLink>
      </div>

      {failed ? (
        <p role="alert" className="rounded-[14px] bg-danger-soft p-4 text-sm font-semibold text-danger">
          {C.loadError}
        </p>
      ) : null}

      {list === null ? null : total === 0 ? (
        <section className="rounded-[22px] bg-surface p-8 text-center shadow-soft">
          <h2 className="text-xl font-extrabold">{C.empty}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{C.emptyText}</p>
          <ButtonLink href={newHref} size="lg" className="mt-5">
            <Plus aria-hidden className="size-5" />
            {C.add}
          </ButtonLink>
        </section>
      ) : (
        <section aria-label={C.title} className="rounded-[22px] bg-surface p-3 shadow-soft sm:p-4">
          <div className="flex flex-col gap-3 p-1 sm:flex-row sm:items-center">
            <div className="relative min-w-0 flex-1">
              <label htmlFor={searchId} className="sr-only">
                {C.search}
              </label>
              <Search aria-hidden className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <Input
                id={searchId}
                type="search"
                value={query}
                autoComplete="off"
                placeholder={C.searchPlaceholder}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShown(PAGE);
                }}
                className="pl-10 pr-11"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label={C.clear}
                  className="absolute right-0 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full text-subtle hover:text-ink"
                >
                  <X aria-hidden className="size-4" />
                </button>
              ) : null}
            </div>
            <div role="group" aria-label={C.sort} className="flex shrink-0 gap-1 rounded-full bg-fill p-1">
              {SORTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={sort === s}
                  onClick={() => setSort(s)}
                  className={cn(
                    "min-h-11 flex-1 rounded-full px-3.5 text-sm transition-colors sm:flex-none",
                    sort === s ? "bg-surface font-bold text-ink shadow-chip" : "font-semibold text-subtle hover:text-ink",
                  )}
                >
                  {C.sorts[s]}
                </button>
              ))}
            </div>
          </div>

          <p className="px-2 pt-2 text-xs font-semibold text-muted" role="status">
            {filtered.length === total ? C.count(total) : C.found(filtered.length, total)}
          </p>

          {filtered.length === 0 ? (
            <p className="m-1 mt-3 rounded-[14px] bg-fill p-4 text-sm text-subtle">{C.noMatch}</p>
          ) : (
            <ul className="mt-1 divide-y divide-line">
              {visible.map(({ p, problems }) => (
                <li key={p.id} className="flex items-center gap-1">
                  <Link
                    href={lp(lang, `/app/profil/?id=${p.id}`)}
                    aria-label={C.open(p.pseudonym)}
                    className="group flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-[14px] px-1.5 py-2.5 hover:bg-fill sm:px-2"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-extrabold text-primary">
                      {p.pseudonym.replace(/[^A-ZÄÖÜ]/g, "").slice(0, 2)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold text-ink">
                        {p.pseudonym} · {P.child.years(p.profile.ageYears)}
                      </span>
                      <span className="block truncate text-sm text-subtle">
                        {problems.length ? problems[0] : C.noProblems}
                        {problems.length > 1 ? ` · ${C.plus(problems.length - 1)}` : ""}
                      </span>
                      <span className="block text-xs text-muted sm:hidden">{formatDate(p.updatedAt, lang)}</span>
                    </span>
                    <span className="hidden shrink-0 text-xs text-muted sm:block">{S.updated(formatDate(p.updatedAt, lang))}</span>
                    <ChevronRight aria-hidden className="hidden size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5 sm:block" />
                  </Link>
                  <Link
                    href={lp(lang, `/app/profil/?id=${p.id}&edit=1`)}
                    aria-label={S.editLabel(p.pseudonym)}
                    className="grid size-11 shrink-0 place-items-center rounded-full text-subtle hover:bg-fill hover:text-ink"
                  >
                    <Pencil aria-hidden className="size-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => remove(p)}
                    aria-label={S.removeLabel(p.pseudonym)}
                    className="grid size-11 shrink-0 place-items-center rounded-full text-subtle hover:bg-danger-soft hover:text-danger"
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {filtered.length > shown ? (
            <div className="p-2 pt-3 text-center">
              <button
                type="button"
                onClick={() => setShown((n) => n + PAGE)}
                className="min-h-11 rounded-full bg-fill px-5 text-sm font-bold text-ink hover:bg-primary-soft hover:text-primary"
              >
                {C.more(Math.min(PAGE, filtered.length - shown))}
              </button>
            </div>
          ) : null}
        </section>
      )}
    </div>
  );
}
