"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp, Check, Info, Pencil, Shuffle, Star, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  MATERIAL_GROUPS,
  SCHOOL_LEVELS,
  TRAITS,
  materialsForPlace,
  suggestDomains,
  themesForAge,
  type ChildProfile,
  type GoalLevel,
  type SchoolLevel,
} from "@/lib/engine";
import { isValidPseudonym } from "@/lib/data/profiles";
import { useModule } from "@/lib/i18n/module";
import { PROBLEM_FAMILIES, profileText } from "@/lib/i18n/modules/profile";
import type { Library, PlaceId, SettingId } from "@/lib/library/types";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ChipButton, Hint, Input, Segmented, Select } from "@/components/ui/form";

export const STEP_COUNT = 8;
const GOAL_LEVELS: GoalLevel[] = ["deutlich_unter", "etwas_unter", "altersgemaess"];

type Props = {
  lib: Library;
  profile: ChildProfile;
  onChange: (p: ChildProfile) => void;
  step: number;
  onStep: (s: number) => void;
  onFinish: () => void;
};

/** Vorschlag der Förderziele aus den Problemen (die 3 wichtigsten). */
export function autoGoals(lib: Library, p: ChildProfile): ChildProfile["goals"] {
  return suggestDomains(lib, p.problems, p.mainProblem)
    .slice(0, 3)
    .map((s) => ({ domain: s.domain, level: p.goals.find((g) => g.domain === s.domain)?.level ?? "etwas_unter" }));
}

export function ProfileForm({ lib, profile, onChange, step, onStep, onFinish }: Props) {
  const T = useModule(profileText);
  const headingId = useId();
  const kuerzelOk = !profile.kuerzel.trim() || isValidPseudonym(profile.kuerzel);
  const [problemsSnapshot, setProblemsSnapshot] = useState<string>(() => profile.problems.join());

  const goNext = () => {
    if (step === 0 && !kuerzelOk) return;
    // Beim Verlassen der Probleme: Förderziele automatisch vorbelegen, wenn sich die Probleme geändert haben
    if (step === 1) {
      const key = profile.problems.join() + "|" + profile.mainProblem;
      if (key !== problemsSnapshot || profile.goals.length === 0) {
        setProblemsSnapshot(key);
        if (profile.problems.length) onChange({ ...profile, goals: autoGoals(lib, profile) });
      }
    }
    if (step < STEP_COUNT - 1) onStep(step + 1);
    else onFinish();
  };

  return (
    <div className="space-y-5">
      <StepProgress step={step} onStep={onStep} />
      <Card>
        <CardBody className="space-y-6">
          <section aria-labelledby={headingId} className="space-y-5">
            <h2 id={headingId} className="text-xl font-extrabold leading-tight" tabIndex={-1}>
              {stepTitle(T, step)}
            </h2>
            {step === 0 ? <ChildStep profile={profile} onChange={onChange} kuerzelOk={kuerzelOk} /> : null}
            {step === 1 ? <ProblemsStep lib={lib} profile={profile} onChange={onChange} /> : null}
            {step === 2 ? <GoalsStep lib={lib} profile={profile} onChange={onChange} /> : null}
            {step === 3 ? <LevelStep lib={lib} profile={profile} onChange={onChange} /> : null}
            {step === 4 ? <TraitsStep profile={profile} onChange={onChange} /> : null}
            {step === 5 ? <ThemeStep lib={lib} profile={profile} onChange={onChange} /> : null}
            {step === 6 ? <FrameStep lib={lib} profile={profile} onChange={onChange} /> : null}
            {step === 7 ? <SummaryStep lib={lib} profile={profile} onStep={onStep} /> : null}
          </section>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <Button variant="ghost" onClick={() => onStep(step - 1)} disabled={step === 0}>
              {T.back}
            </Button>
            <Button size={step === STEP_COUNT - 1 ? "lg" : "md"} onClick={goNext} disabled={step === 0 && !kuerzelOk}>
              {step === STEP_COUNT - 1 ? T.showProposal : T.next}
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

type Texts = ReturnType<typeof useModule<typeof profileText.de>>;

function stepTitle(T: Texts, step: number): string {
  return [
    T.child.title,
    T.problems.title,
    T.goals.title,
    T.level.title,
    T.traits.title,
    T.theme.title,
    T.frame.title,
    T.summary.title,
  ][step];
}

function StepProgress({ step, onStep }: { step: number; onStep: (s: number) => void }) {
  const T = useModule(profileText);
  return (
    <nav aria-label={T.stepOf(step + 1, STEP_COUNT)} className="no-print">
      <p className="mb-2 text-sm font-bold text-primary">
        {T.stepOf(step + 1, STEP_COUNT)} · <span className="text-ink">{T.steps[step]}</span>
      </p>
      <div
        className="h-2 overflow-hidden rounded-full bg-fill-strong"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={STEP_COUNT}
        aria-valuenow={step + 1}
        aria-label={T.stepOf(step + 1, STEP_COUNT)}
      >
        <div className="h-full rounded-full bg-coral transition-[width] duration-300" style={{ width: `${((step + 1) / STEP_COUNT) * 100}%` }} />
      </div>
      <ol className="mt-3 hidden flex-wrap gap-1.5 md:flex">
        {T.steps.map((label, i) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => onStep(i)}
              disabled={i > step}
              aria-current={i === step ? "step" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-xs font-bold transition-colors",
                i === step
                  ? "bg-primary-soft text-primary"
                  : i < step
                    ? "bg-surface text-subtle shadow-chip hover:text-ink"
                    : "text-muted disabled:cursor-default",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-5 place-items-center rounded-full text-[11px]",
                  i < step ? "bg-coral text-ink" : i === step ? "bg-surface text-primary" : "bg-fill text-muted",
                )}
              >
                {i < step ? <Check className="size-3" /> : i + 1}
              </span>
              {label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// --- Schritt 1: Kind ---

function ChildStep({
  profile,
  onChange,
  kuerzelOk,
}: {
  profile: ChildProfile;
  onChange: (p: ChildProfile) => void;
  kuerzelOk: boolean;
}) {
  const T = useModule(profileText);
  const kid = useId();
  const sid = useId();
  const mid = useId();
  return (
    <>
      <fieldset>
        <legend className="mb-2 block text-sm font-bold text-ink">{T.child.age}</legend>
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 10 }, (_, i) => i + 3).map((age) => (
            <ChipButton
              key={age}
              active={profile.ageYears === age}
              onClick={() => onChange({ ...profile, ageYears: age })}
              className="min-w-14 justify-center"
            >
              {T.child.years(age)}
            </ChipButton>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2 [&>*]:min-w-0">
        <div>
          <label htmlFor={mid} className="mb-2 block text-sm font-bold text-ink">
            {T.child.months} <span className="font-medium text-muted">({T.optional})</span>
          </label>
          <Select
            id={mid}
            value={profile.ageMonths === null ? "" : String(profile.ageMonths)}
            onChange={(e) => onChange({ ...profile, ageMonths: e.target.value === "" ? null : Number(e.target.value) })}
          >
            <option value="">{T.child.monthsNone}</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor={sid} className="mb-2 block text-sm font-bold text-ink">
            {T.child.school} <span className="font-medium text-muted">({T.optional})</span>
          </label>
          <Select
            id={sid}
            value={profile.schoolLevel ?? ""}
            onChange={(e) =>
              onChange({ ...profile, schoolLevel: (e.target.value || null) as SchoolLevel | null })
            }
          >
            <option value="">{T.child.schoolLevels.none}</option>
            {SCHOOL_LEVELS.map((s) => (
              <option key={s} value={s}>
                {T.child.schoolLevels[s]}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="max-w-xs">
        <label htmlFor={kid} className="mb-2 block text-sm font-bold text-ink">
          {T.child.kuerzel} <span className="font-medium text-muted">({T.optional})</span>
        </label>
        <Input
          id={kid}
          value={profile.kuerzel}
          maxLength={8}
          autoComplete="off"
          spellCheck={false}
          placeholder="K.M."
          aria-invalid={!kuerzelOk}
          aria-describedby={`${kid}-hint`}
          onChange={(e) => onChange({ ...profile, kuerzel: e.target.value.toUpperCase() })}
        />
        <Hint id={`${kid}-hint`} className={kuerzelOk ? undefined : "font-semibold text-danger"}>
          {kuerzelOk ? T.child.kuerzelHint : T.child.kuerzelInvalid}
        </Hint>
      </div>
    </>
  );
}

// --- Schritt 2: Probleme ---

function ProblemsStep({ lib, profile, onChange }: { lib: Library; profile: ChildProfile; onChange: (p: ChildProfile) => void }) {
  const T = useModule(profileText);
  const [info, setInfo] = useState<string | null>(null);
  const labelOf = (id: string) => lib.taxonomy.problems.find((p) => p.id === id)?.label ?? id;

  const toggle = (id: string) => {
    const has = profile.problems.includes(id);
    const problems = has ? profile.problems.filter((p) => p !== id) : [...profile.problems, id];
    let main = profile.mainProblem;
    if (has && main === id) main = problems[0] ?? null;
    if (!has && !main) main = id;
    onChange({ ...profile, problems, mainProblem: main });
  };

  return (
    <>
      <p className="text-sm text-muted">{T.problems.text}</p>
      {PROBLEM_FAMILIES.map((fam) => {
        const openHere = info && fam.problems.includes(info) ? info : null;
        const desc = openHere ? lib.templates.problems.items[openHere] : null;
        return (
          <fieldset key={fam.id}>
            <legend className="mb-2 block text-sm font-bold text-ink">{T.problems.families[fam.id]}</legend>
            <ul className="flex flex-wrap gap-2">
              {fam.problems.map((id) => {
                const active = profile.problems.includes(id);
                return (
                  <li key={id} className="flex items-center">
                    <ChipButton active={active} onClick={() => toggle(id)} className="rounded-r-none pr-3">
                      {active ? <Check aria-hidden className="mr-1.5 size-4" /> : null}
                      {labelOf(id)}
                      {profile.mainProblem === id ? <Star aria-hidden className="ml-1.5 size-3.5 fill-current" /> : null}
                    </ChipButton>
                    <button
                      type="button"
                      onClick={() => setInfo(openHere === id ? null : id)}
                      aria-expanded={openHere === id}
                      aria-label={T.problems.info(labelOf(id))}
                      className={cn(
                        "grid min-h-11 w-10 place-items-center rounded-r-full text-subtle shadow-chip transition-colors hover:text-primary",
                        active ? "bg-primary-soft text-primary" : "bg-surface",
                      )}
                    >
                      <Info aria-hidden className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
            {openHere && desc ? (
              <div className="mt-3 rounded-[14px] bg-fill p-4 text-sm leading-relaxed text-body" role="region" aria-label={labelOf(openHere)}>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-bold text-ink">{labelOf(openHere)}</p>
                  <button
                    type="button"
                    onClick={() => setInfo(null)}
                    aria-label={T.problems.close}
                    className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
                <p className="mt-1">{desc.description}</p>
                <p className="mt-3 font-bold text-ink">{T.problems.signs}</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5">
                  {desc.signs.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <p className="mt-3 font-bold text-ink">{T.problems.focus}</p>
                <p className="mt-1">{desc.focus}</p>
                <p className="mt-3 text-xs text-muted">{lib.templates.problems.disclaimer}</p>
              </div>
            ) : null}
          </fieldset>
        );
      })}

      {profile.problems.length > 1 ? (
        <Segmented
          name="main-problem"
          legend={T.problems.main}
          value={profile.mainProblem ?? profile.problems[0]}
          options={profile.problems.map((id) => ({ value: id, label: labelOf(id) }))}
          onChange={(v) => onChange({ ...profile, mainProblem: v })}
        />
      ) : null}
      <p className="text-sm font-semibold text-subtle" role="status">
        {profile.problems.length ? T.problems.selected(profile.problems.length) : T.problems.noneHint}
      </p>
    </>
  );
}

// --- Schritt 3: Förderziele ---

function GoalsStep({ lib, profile, onChange }: { lib: Library; profile: ChildProfile; onChange: (p: ChildProfile) => void }) {
  const T = useModule(profileText);
  const labelOf = (id: string) => lib.taxonomy.domains.find((d) => d.id === id)?.label ?? id;
  const suggested = suggestDomains(lib, profile.problems, profile.mainProblem)
    .slice(0, 8)
    .map((s) => s.domain);
  const others = lib.taxonomy.domains.map((d) => d.id).filter((d) => !suggested.includes(d));
  const chosen = profile.goals.map((g) => g.domain);
  const full = chosen.length >= 3;

  const toggle = (d: string) => {
    if (chosen.includes(d)) onChange({ ...profile, goals: profile.goals.filter((g) => g.domain !== d) });
    else if (!full) onChange({ ...profile, goals: [...profile.goals, { domain: d, level: "etwas_unter" }] });
  };
  const move = (i: number, dir: -1 | 1) => {
    const goals = [...profile.goals];
    const j = i + dir;
    if (j < 0 || j >= goals.length) return;
    [goals[i], goals[j]] = [goals[j], goals[i]];
    onChange({ ...profile, goals });
  };
  const chips = (list: string[]) => (
    <div className="flex flex-wrap gap-2">
      {list.map((d) => {
        const active = chosen.includes(d);
        return (
          <ChipButton key={d} active={active} disabled={!active && full} onClick={() => toggle(d)} className="disabled:opacity-50">
            {active ? <Check aria-hidden className="mr-1.5 size-4" /> : null}
            {labelOf(d)}
          </ChipButton>
        );
      })}
    </div>
  );

  return (
    <>
      <p className="text-sm text-muted">{T.goals.text}</p>
      <div>
        <h3 className="mb-2 text-sm font-bold text-ink">{T.goals.priorities}</h3>
        {profile.goals.length ? (
          <ol className="space-y-2">
            {profile.goals.map((g, i) => (
              <li key={g.domain} className="flex items-center gap-2 rounded-[14px] bg-primary-soft py-1 pl-4 pr-1">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-coral text-xs font-bold text-ink">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 font-bold text-primary">{labelOf(g.domain)}</span>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={T.goals.up(labelOf(g.domain))} className="grid size-11 place-items-center rounded-full text-primary hover:bg-surface disabled:opacity-30">
                  <ArrowUp aria-hidden className="size-4" />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === profile.goals.length - 1} aria-label={T.goals.down(labelOf(g.domain))} className="grid size-11 place-items-center rounded-full text-primary hover:bg-surface disabled:opacity-30">
                  <ArrowDown aria-hidden className="size-4" />
                </button>
                <button type="button" onClick={() => toggle(g.domain)} aria-label={T.goals.remove(labelOf(g.domain))} className="grid size-11 place-items-center rounded-full text-primary hover:bg-surface">
                  <X aria-hidden className="size-4" />
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-sm text-muted">{T.goals.empty}</p>
        )}
        {full ? <p className="mt-2 text-xs font-semibold text-subtle">{T.goals.max}</p> : null}
      </div>
      {suggested.length ? (
        <div>
          <h3 className="mb-2 text-sm font-bold text-ink">{T.goals.suggested}</h3>
          {chips(suggested)}
        </div>
      ) : null}
      <div>
        <h3 className="mb-2 text-sm font-bold text-ink">{T.goals.others}</h3>
        {chips(others)}
      </div>
    </>
  );
}

// --- Schritt 4: Stand ---

function LevelStep({ lib, profile, onChange }: { lib: Library; profile: ChildProfile; onChange: (p: ChildProfile) => void }) {
  const T = useModule(profileText);
  const labelOf = (id: string) => lib.taxonomy.domains.find((d) => d.id === id)?.label ?? id;
  if (!profile.goals.length) return <p className="text-sm text-muted">{T.level.empty}</p>;
  return (
    <>
      <p className="text-sm text-muted">{T.level.text}</p>
      {profile.goals.map((g, i) => (
        <Segmented
          key={g.domain}
          name={`level-${g.domain}`}
          legend={`${i + 1}. ${labelOf(g.domain)}`}
          value={g.level}
          options={GOAL_LEVELS.map((l) => ({ value: l, label: T.level.levels[l] }))}
          onChange={(level) =>
            onChange({ ...profile, goals: profile.goals.map((x) => (x.domain === g.domain ? { ...x, level } : x)) })
          }
        />
      ))}
    </>
  );
}

// --- Schritt 5: Besonderheiten ---

function TraitsStep({ profile, onChange }: { profile: ChildProfile; onChange: (p: ChildProfile) => void }) {
  const T = useModule(profileText);
  return (
    <>
      <p className="text-sm text-muted">{T.traits.text}</p>
      <ul className="grid gap-2 md:grid-cols-2">
        {TRAITS.map((id) => {
          const active = profile.traits.includes(id);
          const item = T.traits.items[id];
          return (
            <li key={id}>
              <label
                className={cn(
                  "flex h-full min-h-14 cursor-pointer items-start gap-3 rounded-[14px] p-3.5 transition-[background-color,box-shadow] has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-coral",
                  active ? "bg-primary-soft" : "bg-surface shadow-chip hover:shadow-soft",
                )}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    onChange({
                      ...profile,
                      traits: active ? profile.traits.filter((t) => t !== id) : [...profile.traits, id],
                    })
                  }
                  className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#E8574D]"
                />
                <span>
                  <span className={cn("block text-sm font-bold", active ? "text-primary" : "text-ink")}>{item.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-subtle">{item.effect}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// --- Schritt 6: Thema ---

function ThemeStep({ lib, profile, onChange }: { lib: Library; profile: ChildProfile; onChange: (p: ChildProfile) => void }) {
  const T = useModule(profileText);
  const themes = themesForAge(lib, profile.ageYears);
  const card = (active: boolean) =>
    cn(
      "flex h-full min-h-20 w-full flex-col items-start rounded-[14px] p-4 text-left transition-[background-color,box-shadow]",
      active ? "bg-primary-soft" : "bg-surface shadow-chip hover:shadow-soft",
    );
  return (
    <>
      <p className="text-sm text-muted">{T.theme.text}</p>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        <li>
          <button type="button" aria-pressed={profile.themeId === null} onClick={() => onChange({ ...profile, themeId: null })} className={card(profile.themeId === null)}>
            <span className={cn("flex items-center gap-2 font-bold", profile.themeId === null ? "text-primary" : "text-ink")}>
              <Shuffle aria-hidden className="size-4" />
              {T.theme.surprise}
            </span>
            <span className="mt-1 text-xs text-subtle">{T.theme.surpriseText}</span>
          </button>
        </li>
        {themes.map((th) => {
          const active = profile.themeId === th.id;
          return (
            <li key={th.id}>
              <button type="button" aria-pressed={active} onClick={() => onChange({ ...profile, themeId: th.id })} className={card(active)}>
                <span className={cn("font-bold", active ? "text-primary" : "text-ink")}>{th.name}</span>
                <span className="mt-1 text-xs text-subtle">
                  {T.theme.ages(th.ageMin, th.ageMax)} · {th.titles[0]}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

// --- Schritt 7: Rahmen ---

function FrameStep({ lib, profile, onChange }: { lib: Library; profile: ChildProfile; onChange: (p: ChildProfile) => void }) {
  const T = useModule(profileText);
  const gid = useId();
  const matLabel = (id: string) => lib.taxonomy.materials.find((m) => m.id === id)?.label ?? id;
  const setMaterials = (materials: string[]) =>
    onChange({ ...profile, materials, onlyNoMaterial: materials.length === 0 });

  return (
    <>
      <Segmented
        name="duration"
        legend={T.frame.duration}
        value={profile.duration}
        options={[30, 45, 60].map((n) => ({ value: n, label: T.frame.minutes(n) }))}
        onChange={(duration) => onChange({ ...profile, duration })}
      />
      <Segmented
        name="setting"
        legend={T.frame.setting}
        value={profile.setting}
        options={(["einzel", "partner", "gruppe"] as SettingId[]).map((s) => ({
          value: s,
          label: lib.taxonomy.settings.find((x) => x.id === s)?.label ?? s,
        }))}
        onChange={(setting) =>
          onChange({ ...profile, setting, groupSize: setting === "partner" ? 2 : setting === "gruppe" ? Math.max(3, profile.groupSize) : 1 })
        }
      />
      {profile.setting === "gruppe" ? (
        <div className="max-w-xs">
          <label htmlFor={gid} className="mb-2 block text-sm font-bold text-ink">
            {T.frame.groupSize}
          </label>
          <Select id={gid} value={String(profile.groupSize)} onChange={(e) => onChange({ ...profile, groupSize: Number(e.target.value) })}>
            {Array.from({ length: 10 }, (_, i) => i + 3).map((n) => (
              <option key={n} value={n}>
                {T.frame.children(n)}
              </option>
            ))}
          </Select>
        </div>
      ) : null}
      <Segmented
        name="place"
        legend={T.frame.place}
        value={profile.place}
        options={lib.taxonomy.places.map((p) => ({ value: p.id as PlaceId, label: p.label }))}
        onChange={(place) => onChange({ ...profile, place, materials: materialsForPlace(place), onlyNoMaterial: false })}
      />

      <fieldset className="space-y-4">
        <legend className="mb-1 block text-sm font-bold text-ink">{T.frame.material}</legend>
        <p className="text-xs text-muted">{T.frame.materialHint}</p>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[14px] bg-fill px-4 py-2 text-sm font-bold text-ink">
          <input
            type="checkbox"
            checked={profile.onlyNoMaterial}
            onChange={(e) =>
              onChange({
                ...profile,
                onlyNoMaterial: e.target.checked,
                materials: e.target.checked ? [] : materialsForPlace(profile.place),
              })
            }
            className="size-5 cursor-pointer accent-[#E8574D]"
          />
          {T.frame.onlyNoMaterial}
        </label>
        {!profile.onlyNoMaterial
          ? (Object.keys(MATERIAL_GROUPS) as (keyof typeof MATERIAL_GROUPS)[]).map((group) => {
              const ids = MATERIAL_GROUPS[group];
              const count = ids.filter((m) => profile.materials.includes(m)).length;
              return (
                <div key={group}>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-ink">{T.frame.groups[group]}</h3>
                    <span className="text-xs text-muted">{T.frame.count(count)}</span>
                    <span className="ml-auto flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setMaterials([...new Set([...profile.materials, ...ids])])}>
                        {T.frame.selectAll}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setMaterials(profile.materials.filter((m) => !ids.includes(m)))}>
                        {T.frame.selectNone}
                      </Button>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ids.map((m) => {
                      const active = profile.materials.includes(m);
                      return (
                        <ChipButton
                          key={m}
                          active={active}
                          onClick={() =>
                            setMaterials(active ? profile.materials.filter((x) => x !== m) : [...profile.materials, m])
                          }
                        >
                          {active ? <Check aria-hidden className="mr-1.5 size-4" /> : null}
                          {matLabel(m)}
                        </ChipButton>
                      );
                    })}
                  </div>
                </div>
              );
            })
          : null}
      </fieldset>
    </>
  );
}

// --- Schritt 8: Zusammenfassung ---

export function profileSummary(lib: Library, profile: ChildProfile, T: Texts) {
  const lab = (list: { id: string; label: string }[], id: string) => list.find((x) => x.id === id)?.label ?? id;
  const age =
    T.child.years(profile.ageYears) + (profile.ageMonths ? ` ${profile.ageMonths} ${T.child.months.toLowerCase()}` : "");
  const child = [profile.kuerzel.trim(), age, profile.schoolLevel ? T.child.schoolLevels[profile.schoolLevel] : ""]
    .filter(Boolean)
    .join(" · ");
  const problems = profile.problems
    .map((p) => lab(lib.taxonomy.problems, p) + (p === profile.mainProblem && profile.problems.length > 1 ? " ★" : ""))
    .join(", ");
  const goals = profile.goals
    .map((g, i) => `${i + 1}. ${lab(lib.taxonomy.domains, g.domain)} (${T.level.levels[g.level]})`)
    .join(" · ");
  const traits = profile.traits.map((t) => T.traits.items[t].label).join(" · ");
  const theme = profile.themeId ? lab(lib.templates.themes.map((t) => ({ id: t.id, label: t.name })), profile.themeId) : T.theme.surprise;
  const frame = [
    T.frame.minutes(profile.duration),
    lab(lib.taxonomy.settings, profile.setting) + (profile.setting === "gruppe" ? ` (${profile.groupSize})` : ""),
    lab(lib.taxonomy.places, profile.place),
    profile.onlyNoMaterial ? T.frame.onlyNoMaterial : `${T.frame.material}${T.colon}${profile.materials.length}`,
  ].join(" · ");
  return { child, problems, goals, traits, theme, frame };
}

function SummaryStep({ lib, profile, onStep }: { lib: Library; profile: ChildProfile; onStep: (s: number) => void }) {
  const T = useModule(profileText);
  const s = profileSummary(lib, profile, T);
  const rows: { label: string; value: string; step: number }[] = [
    { label: T.summary.child, value: s.child, step: 0 },
    { label: T.summary.problems, value: s.problems || T.summary.none, step: 1 },
    { label: T.summary.goals, value: s.goals || T.summary.none, step: 2 },
    { label: T.summary.traits, value: s.traits || T.summary.none, step: 4 },
    { label: T.summary.theme, value: s.theme, step: 5 },
    { label: T.summary.frame, value: s.frame, step: 6 },
  ];
  return (
    <>
      <p className="text-sm text-muted">{T.summary.text}</p>
      <dl className="divide-y divide-line rounded-[14px] bg-fill">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-bold uppercase tracking-wide text-subtle">{r.label}</dt>
              <dd className="mt-0.5 text-sm text-ink">{r.value}</dd>
            </div>
            <Button size="sm" variant="ghost" onClick={() => onStep(r.step)} aria-label={`${T.edit}${T.colon}${r.label}`}>
              <Pencil aria-hidden className="size-4" />
              {T.edit}
            </Button>
          </div>
        ))}
      </dl>
    </>
  );
}
