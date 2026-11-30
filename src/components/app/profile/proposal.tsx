"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ClipboardCopy,
  Dices,
  Minus,
  Pencil,
  PenLine,
  Plus,
  RefreshCw,
  Save,
  Shuffle,
  UserRoundPlus,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  addItem,
  composeSession,
  materialsForPlace,
  paramsFromProfile,
  recommendExercises,
  removeItem,
  replaceItem,
  sessionExerciseIds,
  type ChildProfile,
  type Recommendation,
  type Session,
  type SessionParams,
} from "@/lib/engine";
import { profilesAreLocal, rememberExercises, saveProfile, type SavedProfile } from "@/lib/data/profiles";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { profileText } from "@/lib/i18n/modules/profile";
import type { Library, PlaceId, SettingId } from "@/lib/library/types";
import { isWorksheetType } from "@/lib/worksheets/types";
import { isMaterialType } from "@/lib/material/types";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Hint, Input } from "@/components/ui/form";
import { AssistantThinking, useThinking } from "../assistant-thinking";
import { PrintButton } from "../print-button";
import { SaveButton } from "../save-button";
import { SessionView } from "../session-view";

export const CURRENT_PROFILE_KEY = "motorika-current-profile";
export const CURRENT_SESSION_KEY = "motorika-current-session";

type Tab = "uebungen" | "stunde" | "blaetter" | "material" | "hausaufgaben";
const TABS: Tab[] = ["uebungen", "stunde", "blaetter", "material", "hausaufgaben"];

type Mods = {
  seed: number;
  energy: SessionParams["energy"];
  duration: number | null;
  setting: SettingId | null;
  place: PlaceId | null;
  noMaterial: boolean | null;
};

const NO_MODS: Mods = { seed: 1, energy: "normal", duration: null, setting: null, place: null, noMaterial: null };

function buildParams(profile: ChildProfile, mods: Mods, recent: string[]): SessionParams {
  const base = paramsFromProfile(profile, { seed: mods.seed, energy: mods.energy, avoid: recent });
  const place = mods.place ?? base.place;
  const noMaterial = mods.noMaterial ?? base.noMaterial;
  let available = base.available;
  if (mods.place && mods.place !== profile.place) available = materialsForPlace(mods.place);
  if (mods.noMaterial === true) available = [];
  if (mods.noMaterial === false && profile.onlyNoMaterial) available = materialsForPlace(place ?? "turnhalle");
  const setting = mods.setting ?? base.setting;
  return {
    ...base,
    duration: mods.duration ?? base.duration,
    setting,
    groupSize: setting === "gruppe" ? Math.max(3, profile.groupSize) : setting === "partner" ? 2 : 1,
    place,
    noMaterial,
    available,
  };
}

export function Proposal({
  lib,
  profile,
  savedId,
  recent,
  onEdit,
  onNew,
  onSaved,
}: {
  lib: Library;
  profile: ChildProfile;
  savedId: string | null;
  recent: string[];
  onEdit: () => void;
  onNew: () => void;
  onSaved: (saved: SavedProfile) => void;
}) {
  const T = useModule(profileText);
  const t = useT();
  const lang = useLang();
  const tabsId = useId();
  const [tab, setTab] = useState<Tab>("uebungen");
  const [mods, setMods] = useState<Mods>(NO_MODS);
  const [edited, setEdited] = useState<{ key: string; session: Session } | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);

  const params = useMemo(() => buildParams(profile, mods, recent), [profile, mods, recent]);
  const key = useMemo(() => JSON.stringify(params), [params]);
  const baseSession = useMemo(() => composeSession(lib, params), [lib, params]);
  const session = edited && edited.key === key ? edited.session : baseSession;
  const ready = useThinking(key);
  const recs = useMemo(
    () => recommendExercises(lib, { ...params, exclude: [...params.exclude, ...dismissed] }, 10),
    [lib, params, dismissed],
  );
  const inSession = new Set(sessionExerciseIds(session));

  // Für Arbeitsblatt-, Material- und Berichtswerkzeug (Links mit ?profil=current&src=session)
  useEffect(() => {
    try {
      window.sessionStorage.setItem(CURRENT_PROFILE_KEY, JSON.stringify(profile));
      window.sessionStorage.setItem(CURRENT_SESSION_KEY, JSON.stringify(session));
    } catch {
      /* Speicher nicht verfügbar */
    }
  }, [profile, session]);

  const edit = (next: Session) => setEdited({ key, session: next });
  const setMod = (patch: Partial<Mods>) => setMods((m) => ({ ...m, ...patch }));
  const profileRef = savedId ?? "current";
  const age = T.child.years(profile.ageYears);

  return (
    <div className="space-y-5">
      {/* Kopf mit Aktionen */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-[1.6rem] font-extrabold leading-tight sm:text-[1.9rem]">{T.proposal.title(profile.kuerzel.trim())}</h1>
          <p className="mt-1 text-sm text-muted">
            {T.proposal.meta(age, params.duration)}
            {session.problems.length ? ` · ${session.problems.map((p) => p.label).join(", ")}` : ""}
          </p>
        </div>
        <div className="no-print flex flex-wrap items-start gap-2">
          {profile.kuerzel.trim() ? (
            <ProfileSaver profile={profile} savedId={savedId} session={session} onSaved={onSaved} />
          ) : null}
          <Button variant="secondary" size="sm" onClick={onEdit}>
            <Pencil aria-hidden className="size-4" />
            {T.proposal.editProfile}
          </Button>
          <Button variant="ghost" size="sm" onClick={onNew}>
            <UserRoundPlus aria-hidden className="size-4" />
            {T.proposal.newProfile}
          </Button>
        </div>
      </div>

      {profile.kuerzel.trim() ? null : (
        <ProfileSaver profile={profile} savedId={savedId} session={session} onSaved={onSaved} />
      )}

      {/* Reiter */}
      <div role="tablist" aria-label={T.proposal.title(profile.kuerzel.trim())} className="no-print flex flex-wrap gap-2">
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${tabsId}-${id}`}
            aria-selected={tab === id}
            aria-controls={`${tabsId}-panel`}
            onClick={() => setTab(id)}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full px-4 text-sm transition-[background-color,box-shadow,color]",
              tab === id ? "bg-ink font-bold text-white" : "bg-surface font-semibold text-subtle shadow-chip hover:text-ink",
            )}
          >
            {T.proposal.tabs[id]}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-${tab}`} className="min-w-0">
        {!ready ? (
          <AssistantThinking />
        ) : tab === "uebungen" ? (
          <ExercisesTab
            recs={recs}
            inSession={inSession}
            onReplace={(id) => setDismissed((d) => [...d, id])}
            onAdd={(id) => edit(addItem(lib, session, id))}
          />
        ) : tab === "stunde" ? (
          <div className="space-y-4">
            <VariantBar params={params} profile={profile} mods={mods} setMod={setMod} />
            <SessionView
              session={session}
              onReplace={(slot) => edit(replaceItem(lib, session, slot))}
              onRemove={(slot) => edit(removeItem(lib, session, slot))}
            />
            <div className="no-print flex flex-wrap gap-2">
              <PrintButton />
              <SaveButton
                label={T.proposal.saveHistory}
                getPayload={() => {
                  if (savedId) void rememberExercises(savedId, sessionExerciseIds(session));
                  return {
                    kind: "stunde",
                    title: [session.title, profile.kuerzel.trim()].filter(Boolean).join(" · "),
                    input: { profile, params },
                    output: { session },
                  };
                }}
              />
            </div>
          </div>
        ) : tab === "blaetter" ? (
          <LinksTab
            intro={T.sheets.intro}
            icon={<PenLine aria-hidden className="size-5" />}
            items={worksheetLinks(lib, session).map((w) => ({
              key: w.type,
              title: t.app.arbeitsblatt.types[w.type as keyof typeof t.app.arbeitsblatt.types] ?? w.type,
              meta: T.sheets.forDomain(w.domainLabel),
              href: lp(
                lang,
                `/app/arbeitsblatt/?type=${w.type}&theme=${session.themeId}&age=${profile.ageYears}&profil=${encodeURIComponent(profileRef)}`,
              ),
            }))}
          />
        ) : tab === "material" ? (
          <LinksTab
            intro={T.sheets.material}
            icon={<Dices aria-hidden className="size-5" />}
            items={materialLinks(lib, session).map((m) => ({
              key: m.type,
              title: t.app.material.types[m.type as keyof typeof t.app.material.types] ?? m.type,
              meta: m.domainLabel ? T.sheets.forDomain(m.domainLabel) : session.themeName,
              href: lp(lang, `/app/material/?type=${m.type}&profil=${encodeURIComponent(profileRef)}&src=session`),
            }))}
          />
        ) : (
          <HomeworkTab session={session} planHref={lp(lang, `/app/material/?type=wochenplan&profil=${encodeURIComponent(profileRef)}&src=session`)} />
        )}
      </div>
      <p className="no-print text-xs text-muted">{T.proposal.recentNote}</p>
    </div>
  );
}

// --- Varianten ---

function VariantBar({
  params,
  profile,
  mods,
  setMod,
}: {
  params: SessionParams;
  profile: ChildProfile;
  mods: Mods;
  setMod: (p: Partial<Mods>) => void;
}) {
  const T = useModule(profileText);
  const S = T.session;
  const btn =
    "inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-[background-color,box-shadow,color]";
  const off = "bg-surface text-subtle shadow-chip hover:text-ink";
  const on = "bg-primary-soft font-bold text-primary";
  const isGroup = params.setting !== "einzel";
  return (
    <div className="no-print rounded-[18px] bg-surface p-4 shadow-soft">
      <p className="mb-2 text-sm font-bold text-ink">{S.variants}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={cn(btn, off)} onClick={() => setMod({ seed: mods.seed + 1 })}>
          <Shuffle aria-hidden className="size-4" />
          {S.other}
        </button>
        <button
          type="button"
          aria-pressed={mods.energy === "calm"}
          className={cn(btn, mods.energy === "calm" ? on : off)}
          onClick={() => setMod({ energy: mods.energy === "calm" ? "normal" : "calm" })}
        >
          {S.calmer}
        </button>
        <button
          type="button"
          aria-pressed={mods.energy === "active"}
          className={cn(btn, mods.energy === "active" ? on : off)}
          onClick={() => setMod({ energy: mods.energy === "active" ? "normal" : "active" })}
        >
          {S.active}
        </button>
        <button
          type="button"
          className={cn(btn, off)}
          disabled={params.duration <= 30}
          onClick={() => setMod({ duration: Math.max(30, params.duration - 15) })}
        >
          <Minus aria-hidden className="size-4" />
          {S.shorter}
        </button>
        <button
          type="button"
          className={cn(btn, off)}
          disabled={params.duration >= 90}
          onClick={() => setMod({ duration: Math.min(90, params.duration + 15) })}
        >
          <Plus aria-hidden className="size-4" />
          {S.longer}
        </button>
        <button
          type="button"
          aria-pressed={params.noMaterial}
          className={cn(btn, params.noMaterial ? on : off)}
          onClick={() => setMod({ noMaterial: !params.noMaterial })}
        >
          {S.noMaterial}
        </button>
        <button
          type="button"
          className={cn(btn, off)}
          onClick={() => setMod({ setting: isGroup ? "einzel" : "gruppe" })}
        >
          {isGroup ? S.single : S.group}
        </button>
        <button
          type="button"
          aria-pressed={params.place === "klassenzimmer"}
          className={cn(btn, params.place === "klassenzimmer" ? on : off)}
          onClick={() =>
            setMod({ place: params.place === "klassenzimmer" ? (profile.place === "klassenzimmer" ? "turnhalle" : profile.place) : "klassenzimmer" })
          }
        >
          {S.classroom}
        </button>
      </div>
    </div>
  );
}

// --- Übungen ---

function ExercisesTab({
  recs,
  inSession,
  onReplace,
  onAdd,
}: {
  recs: Recommendation[];
  inSession: Set<string>;
  onReplace: (id: string) => void;
  onAdd: (id: string) => void;
}) {
  const T = useModule(profileText);
  const E = T.exercises;
  const lang = useLang();
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">{E.intro}</p>
      <ol className="grid gap-3 lg:grid-cols-2 [&>*]:min-w-0">
        {recs.map((r, i) => {
          const ex = r.exercise;
          const added = inSession.has(ex.id);
          return (
            <li key={ex.id}>
              <Card className="h-full">
                <CardBody className="flex h-full flex-col gap-3 p-4 sm:p-5">
                  <div className="flex gap-3">
                    <ExerciseIllustration spec={ex.illustration} title={ex.title} className="w-28 shrink-0 self-start sm:w-32" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="grid size-6 place-items-center rounded-full bg-fill text-xs font-bold text-subtle">{i + 1}</span>
                        <Badge tone="outline">{E.minutes(ex.durationMin)}</Badge>
                      </div>
                      <h3 className="mt-1.5 font-bold leading-snug text-ink">{ex.title}</h3>
                      <p className="mt-1 text-xs font-semibold leading-relaxed text-primary">
                        {E.target}{T.colon}{r.targets.join(", ")}
                        {r.adaptedFor.length ? ` · ${E.adaptedFor}${T.colon}${r.adaptedFor.join(", ")}` : ""}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-body">{ex.summary}</p>
                  {r.adaptations.length ? (
                    <div className="rounded-[14px] bg-primary-soft p-3 text-sm leading-relaxed text-body">
                      {r.adaptations.map((a) => (
                        <p key={a.problem}>
                          <span className="font-bold text-primary">{E.adaptation(a.problem)}{T.colon}</span>
                          {a.text}
                        </p>
                      ))}
                    </div>
                  ) : null}
                  <details className="text-sm text-body">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center font-bold text-primary">{E.why}</summary>
                    <p className="leading-relaxed">{ex.why}</p>
                    <dl className="mt-2 grid gap-2 sm:grid-cols-2">
                      <div>
                        <dt className="font-bold text-ink">{E.easier}</dt>
                        <dd>{ex.easier}</dd>
                      </div>
                      <div>
                        <dt className="font-bold text-ink">{E.harder}</dt>
                        <dd>{ex.harder}</dd>
                      </div>
                    </dl>
                  </details>
                  {r.missing.length ? (
                    <p className="text-xs font-semibold text-warn-ink">
                      {E.missing}{T.colon}{r.missing.map((m) => m.label).join(", ")}
                    </p>
                  ) : null}
                  <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                    {added ? (
                      <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary-soft px-4 text-sm font-bold text-primary">
                        <Check aria-hidden className="size-4" />
                        {E.inSession}
                      </span>
                    ) : (
                      <Button size="sm" onClick={() => onAdd(ex.id)} aria-label={E.addLabel(ex.title)}>
                        <Plus aria-hidden className="size-4" />
                        {E.add}
                      </Button>
                    )}
                    <Button size="sm" variant="ghost" onClick={() => onReplace(ex.id)} aria-label={E.replaceLabel(ex.title)}>
                      <RefreshCw aria-hidden className="size-4" />
                      {E.replace}
                    </Button>
                    <Link
                      href={lp(lang, `/app/bibliothek/${ex.slug}/`)}
                      className="inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-sm font-bold text-subtle hover:bg-primary-soft hover:text-primary"
                    >
                      {E.details}
                      <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  </div>
                </CardBody>
              </Card>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

// --- Arbeitsblätter und Material ---

function domainLabel(lib: Library, id: string) {
  return lib.taxonomy.domains.find((d) => d.id === id)?.label ?? id;
}

function worksheetLinks(lib: Library, session: Session) {
  const out: { type: string; domainLabel: string }[] = [];
  for (const d of session.focusDomains) {
    for (const type of lib.templates.domains[d.id]?.worksheetTypes ?? []) {
      if (isWorksheetType(type) && !out.some((o) => o.type === type)) out.push({ type, domainLabel: d.label });
    }
  }
  if (!out.length) out.push({ type: "labyrinth", domainLabel: domainLabel(lib, "visuell") });
  return out.slice(0, 6);
}

function materialLinks(lib: Library, session: Session) {
  const out: { type: string; domainLabel: string | null }[] = [{ type: "stationen", domainLabel: null }];
  for (const d of session.focusDomains) {
    for (const type of lib.templates.domains[d.id]?.materialTypes ?? []) {
      if (isMaterialType(type) && !out.some((o) => o.type === type)) out.push({ type, domainLabel: d.label });
    }
  }
  for (const type of ["wuerfel", "urkunde", "wochenplan"]) {
    if (!out.some((o) => o.type === type)) out.push({ type, domainLabel: null });
  }
  return out.slice(0, 8);
}

function LinksTab({
  intro,
  icon,
  items,
}: {
  intro: string;
  icon: React.ReactNode;
  items: { key: string; title: string; meta: string; href: string }[];
}) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">{intro}</p>
      <ul className="grid gap-3 md:grid-cols-2 [&>*]:min-w-0">
        {items.map((it) => (
          <li key={it.key}>
            <Link
              href={it.href}
              className="group flex min-h-16 items-center gap-4 rounded-[14px] bg-surface px-4 py-3 shadow-soft transition-shadow hover:shadow-raised"
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-primary-soft text-primary">{icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-ink">{it.title}</span>
                <span className="block text-xs text-subtle">{it.meta}</span>
              </span>
              <ArrowRight aria-hidden className="size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- Hausaufgaben ---

function HomeworkTab({ session, planHref }: { session: Session; planHref: string }) {
  const T = useModule(profileText);
  const H = T.homework;
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">{H.intro}</p>
      <section className="space-y-3">
        <h2 className="text-lg font-extrabold">{H.exercises}</h2>
        <ul className="grid gap-3 md:grid-cols-2 [&>*]:min-w-0">
          {session.homework.items.map((h) => (
            <li key={h.exerciseId} className="rounded-[18px] bg-surface p-4 shadow-soft">
              <p className="font-bold text-ink">{h.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-body">{h.text}</p>
            </li>
          ))}
        </ul>
        <Link
          href={planHref}
          className="no-print inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-primary hover:bg-primary-soft"
        >
          {H.plan}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-extrabold">{H.letter}</h2>
        <div className="whitespace-pre-line rounded-[18px] bg-surface p-5 text-sm leading-relaxed text-body shadow-soft">
          {session.homework.letter}
        </div>
        <div className="no-print flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              navigator.clipboard
                ?.writeText(session.homework.letter)
                .then(() => setCopied(true))
                .catch(() => setCopied(false));
            }}
          >
            <ClipboardCopy aria-hidden className="size-4" />
            {H.copy}
          </Button>
          <PrintButton />
          {copied ? (
            <span role="status" className="text-xs font-semibold text-primary">
              {H.copied}
            </span>
          ) : null}
        </div>
      </section>
    </div>
  );
}

// --- Profil speichern ---

function ProfileSaver({
  profile,
  savedId,
  session,
  onSaved,
}: {
  profile: ChildProfile;
  savedId: string | null;
  session: Session;
  onSaved: (saved: SavedProfile) => void;
}) {
  const T = useModule(profileText);
  const P = T.proposal;
  const inputId = useId();
  const [kuerzel, setKuerzel] = useState(profile.kuerzel);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, setPending] = useState(false);
  const needsKuerzel = !profile.kuerzel.trim();

  const save = () => {
    setPending(true);
    const p = { ...profile, kuerzel: needsKuerzel ? kuerzel : profile.kuerzel };
    saveProfile(p, savedId).then((res) => {
      setPending(false);
      if (res.ok) {
        void rememberExercises(res.data.id, sessionExerciseIds(session));
        setStatus({ ok: true, text: profilesAreLocal() ? P.profileSavedLocal : P.profileSaved });
        onSaved(res.data);
      } else {
        setStatus({ ok: false, text: res.error === "invalid" ? P.profileNeedsKuerzel : P.profileError });
      }
    });
  };

  return (
    <div
      className={cn(
        "no-print",
        needsKuerzel
          ? "flex flex-wrap items-end gap-3 rounded-[18px] bg-surface p-4 shadow-soft"
          : "flex max-w-56 flex-col items-start gap-1",
      )}
    >
      {needsKuerzel ? (
        <div className="w-36">
          <label htmlFor={inputId} className="mb-1.5 block text-xs font-bold text-ink">
            {P.kuerzelLabel}
          </label>
          <Input
            id={inputId}
            value={kuerzel}
            maxLength={8}
            placeholder="K.M."
            autoComplete="off"
            onChange={(e) => setKuerzel(e.target.value.toUpperCase())}
            className="min-h-11"
          />
        </div>
      ) : null}
      <Button variant={needsKuerzel ? "secondary" : "primary"} size="sm" onClick={save} disabled={pending}>
        <Save aria-hidden className="size-4" />
        {savedId ? P.updateProfile : P.saveProfile}
      </Button>
      {status ? (
        <p role="status" className={cn("text-xs font-semibold", status.ok ? "text-primary" : "text-danger")}>
          {status.text}
        </p>
      ) : needsKuerzel ? (
        <Hint className="mt-0">{P.profileNeedsKuerzel}</Hint>
      ) : null}
    </div>
  );
}
