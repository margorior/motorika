"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Check, Dices, PenLine, RotateCcw } from "lucide-react";
import { DEFAULT_PARAMS, findActivities, type Recommendation } from "@/lib/engine";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { PROBLEM_FAMILIES, profileText } from "@/lib/i18n/modules/profile";
import { searchText } from "@/lib/i18n/modules/search";
import type { Library } from "@/lib/library/types";
import { useLibrary } from "@/lib/library/use-library";
import { isMaterialType } from "@/lib/material/types";
import { isWorksheetType } from "@/lib/worksheets/types";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ChipButton } from "@/components/ui/form";
import { AssistantThinking, useThinking } from "../assistant-thinking";
import { ToolLoading } from "../pro-gate";
import { SavedProfilePicker } from "../saved-profile-picker";

type Query = { age: number; problems: string[]; domains: string[] };

function initialQuery(sp: URLSearchParams, lib: Library | null): Query {
  const age = Number(sp.get("age"));
  const known = (ids: string[], list: { id: string }[] | undefined) =>
    list ? ids.filter((x) => list.some((p) => p.id === x)) : ids;
  return {
    age: Number.isInteger(age) && age >= 3 && age <= 12 ? age : 6,
    problems: known(sp.getAll("problem"), lib?.taxonomy.problems).slice(0, 5),
    domains: known(sp.getAll("domain"), lib?.taxonomy.domains).slice(0, 5),
  };
}

export function SucheTool() {
  const lib = useLibrary();
  const sp = useSearchParams();
  if (!lib) return <ToolLoading />;
  return <SucheForm lib={lib} initial={initialQuery(new URLSearchParams(sp.toString()), lib)} />;
}

function SucheForm({ lib, initial }: { lib: Library; initial: Query }) {
  const S = useModule(searchText);
  const P = useModule(profileText);
  const [q, setQ] = useState<Query>(initial);
  const [profileId, setProfileId] = useState<string | null>(null);
  const active = q.problems.length > 0 || q.domains.length > 0;
  const key = active ? JSON.stringify(q) : null;
  const ready = useThinking(key);
  const result = useMemo(
    () =>
      active
        ? findActivities(lib, {
            ...DEFAULT_PARAMS,
            age: q.age,
            problems: q.problems,
            mainProblem: q.problems[0] ?? null,
            domains: q.domains,
            seed: 7,
          })
        : null,
    [lib, q, active],
  );
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const label = (list: { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label ?? id;

  return (
    <div className="space-y-6">
      <Card>
        <CardBody className="space-y-5">
          <SavedProfilePicker
            value={profileId}
            className="max-w-sm"
            onPick={(saved) => {
              setProfileId(saved?.id ?? null);
              if (saved) {
                setQ({
                  age: saved.profile.ageYears,
                  problems: saved.profile.problems.slice(0, 5),
                  domains: saved.profile.goals.map((g) => g.domain),
                });
              }
            }}
          />
          <fieldset>
            <legend className="mb-2 block text-sm font-bold text-ink">{S.age}</legend>
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 10 }, (_, i) => i + 3).map((age) => (
                <ChipButton key={age} active={q.age === age} onClick={() => setQ({ ...q, age })} className="min-w-14 justify-center">
                  {P.child.years(age)}
                </ChipButton>
              ))}
            </div>
          </fieldset>
          <fieldset className="space-y-3">
            <legend className="mb-1 block text-sm font-bold text-ink">{S.problems}</legend>
            {PROBLEM_FAMILIES.map((fam) => (
              <div key={fam.id}>
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-subtle">{P.problems.families[fam.id]}</p>
                <div className="flex flex-wrap gap-2">
                  {fam.problems.map((id) => (
                    <ChipButton key={id} active={q.problems.includes(id)} onClick={() => setQ({ ...q, problems: toggle(q.problems, id) })}>
                      {q.problems.includes(id) ? <Check aria-hidden className="mr-1.5 size-4" /> : null}
                      {label(lib.taxonomy.problems, id)}
                    </ChipButton>
                  ))}
                </div>
              </div>
            ))}
          </fieldset>
          <fieldset>
            <legend className="mb-2 block text-sm font-bold text-ink">{S.domains}</legend>
            <div className="flex flex-wrap gap-2">
              {lib.taxonomy.domains.map((d) => (
                <ChipButton key={d.id} active={q.domains.includes(d.id)} onClick={() => setQ({ ...q, domains: toggle(q.domains, d.id) })}>
                  {q.domains.includes(d.id) ? <Check aria-hidden className="mr-1.5 size-4" /> : null}
                  {d.label}
                </ChipButton>
              ))}
            </div>
          </fieldset>
          {active ? (
            <Button variant="ghost" size="sm" onClick={() => setQ({ ...q, problems: [], domains: [] })}>
              <RotateCcw aria-hidden className="size-4" />
              {S.reset}
            </Button>
          ) : null}
        </CardBody>
      </Card>

      {!result ? (
        <p className="rounded-[14px] bg-fill p-4 text-sm text-subtle">{S.prompt}</p>
      ) : !ready ? (
        <AssistantThinking />
      ) : (
        <Results lib={lib} q={q} result={result} profileId={profileId} />
      )}
    </div>
  );
}

function Results({
  lib,
  q,
  result,
  profileId,
}: {
  lib: Library;
  q: Query;
  result: ReturnType<typeof findActivities>;
  profileId: string | null;
}) {
  const S = useModule(searchText);
  const t = useT();
  const lang = useLang();
  const profilQuery = profileId ? `&profil=${encodeURIComponent(profileId)}` : "";
  const domainLabel = (id: string) => lib.taxonomy.domains.find((d) => d.id === id)?.label ?? id;
  return (
    <div className="space-y-6">
      {result.problems.map((p) => (
        <section key={p.id} className="rounded-[18px] bg-surface p-5 shadow-soft" aria-labelledby={`about-${p.id}`}>
          <p className="text-xs font-bold uppercase tracking-wide text-primary">{S.about}</p>
          <h2 id={`about-${p.id}`} className="mt-1 text-xl font-extrabold">
            {p.label}
          </h2>
          <p className="mt-2 leading-relaxed text-body">{p.description}</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2 [&>*]:min-w-0">
            <div>
              <h3 className="text-sm font-bold text-ink">{S.signs}</h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-body">
                {p.signs.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-bold text-ink">{S.focus}</h3>
              <p className="mt-1 text-sm leading-relaxed text-body">{p.focus}</p>
            </div>
          </div>
        </section>
      ))}
      {result.problems.length ? (
        <Alert tone="info">
          <p className="text-sm">{result.disclaimer}</p>
        </Alert>
      ) : null}

      {result.focusDomains.length ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-sm font-bold text-ink">{S.focusDomains}</span>
          {result.focusDomains.map((d) => (
            <Badge key={d.id} tone="primary">
              {d.label}
            </Badge>
          ))}
        </div>
      ) : null}

      <RecGroup title={S.activities} recs={result.activities} />
      {result.games.length ? <RecGroup title={S.games} recs={result.games} /> : null}

      <div className="grid gap-5 md:grid-cols-2 [&>*]:min-w-0">
        <LinkGroup
          title={S.worksheets}
          icon={<PenLine aria-hidden className="size-5" />}
          items={result.worksheets
            .filter((w) => isWorksheetType(w.type))
            .map((w) => ({
              key: w.type,
              title: t.app.arbeitsblatt.types[w.type as keyof typeof t.app.arbeitsblatt.types],
              meta: S.forDomain(domainLabel(w.domain)),
              href: lp(lang, `/app/arbeitsblatt/?type=${w.type}&age=${q.age}${profilQuery}`),
            }))}
        />
        <LinkGroup
          title={S.material}
          icon={<Dices aria-hidden className="size-5" />}
          items={result.materials
            .filter((m) => isMaterialType(m.type))
            .map((m) => ({
              key: m.type,
              title: t.app.material.types[m.type as keyof typeof t.app.material.types],
              meta: S.forDomain(domainLabel(m.domain)),
              href: lp(lang, `/app/material/?type=${m.type}&age=${q.age}${profilQuery}`),
            }))}
        />
      </div>

      <ButtonLink href={lp(lang, "/app/profil/?new=1")} variant="secondary">
        {S.toProfile}
        <ArrowRight aria-hidden className="size-4" />
      </ButtonLink>
    </div>
  );
}

function RecGroup({ title, recs }: { title: string; recs: Recommendation[] }) {
  const S = useModule(searchText);
  const lang = useLang();
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 [&>*]:min-w-0">
        {recs.map((r) => (
          <li key={r.exercise.id}>
            <Link
              href={lp(lang, `/app/bibliothek/${r.exercise.slug}/`)}
              className="group flex h-full flex-col gap-2 rounded-[18px] bg-surface p-4 shadow-soft transition-shadow hover:shadow-raised"
            >
              <ExerciseIllustration spec={r.exercise.illustration} />
              <span className="font-bold leading-snug text-ink">{r.exercise.title}</span>
              <span className="text-xs font-semibold text-primary">{r.targets.join(", ")}</span>
              <span className="line-clamp-3 text-sm leading-relaxed text-subtle">{r.exercise.summary}</span>
              <span className="mt-auto flex items-center justify-between pt-1 text-xs font-bold text-subtle">
                {S.minutes(r.exercise.durationMin)}
                <ArrowRight aria-hidden className="size-4 text-coral transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function LinkGroup({
  title,
  icon,
  items,
}: {
  title: string;
  icon: React.ReactNode;
  items: { key: string; title: string; meta: string; href: string }[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-extrabold">{title}</h2>
      <ul className="space-y-2">
        {items.map((it) => (
          <li key={it.key}>
            <Link
              href={it.href}
              className="group flex min-h-14 items-center gap-3 rounded-[14px] bg-surface px-4 py-2.5 shadow-soft transition-shadow hover:shadow-raised"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-primary-soft text-primary">{icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink">{it.title}</span>
                <span className="block text-xs text-subtle">{it.meta}</span>
              </span>
              <ArrowRight aria-hidden className="size-5 shrink-0 text-coral" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
