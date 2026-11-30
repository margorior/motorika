"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronLeft, Minus, Pencil, Plus, RefreshCw, Save, Shuffle } from "lucide-react";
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
  themesForAge,
  type ChildProfile,
  type Recommendation,
  type Session,
  type SessionParams,
} from "@/lib/engine";
import { profilesAreLocal, rememberExercises, saveProfile, type SavedProfile } from "@/lib/data/profiles";
import { lp } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { childrenText } from "@/lib/i18n/modules/children";
import { profileText } from "@/lib/i18n/modules/profile";
import type { Library, PlaceId, SettingId } from "@/lib/library/types";
import type { MaterialType } from "@/lib/material/types";
import { ExerciseIllustration } from "@/components/exercise-illustration";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Hint, Input } from "@/components/ui/form";
import { AssistantThinking, useThinking } from "../assistant-thinking";
import { PrintButton } from "../print-button";
import { SaveButton } from "../save-button";
import { useSession } from "../session-provider";
import { SessionView } from "../session-view";
import { applyProfileToWorksheet, ArbeitsblattTool, type ArbeitsblattState } from "../tools/arbeitsblatt-tool";
import { applyProfileToReport, BerichtTool } from "../tools/bericht-tool";
import { applyProfileToMaterial, MaterialTool, suggestedMaterialTypes, type MaterialState } from "../tools/material-tool";
import { ParentsTab } from "./parents-tab";

// Kinderseite: alles für die Arbeit mit einem Kind in Reitern auf EINER Seite –
// Übungen, Stunde, Arbeitsblätter, Material, Elternplan (QR-Code), Bericht.

export const CHILD_TABS = ["uebungen", "stunde", "blaetter", "material", "hausaufgaben", "bericht"] as const;
export type ChildTab = (typeof CHILD_TABS)[number];

export function isChildTab(v: unknown): v is ChildTab {
  return (CHILD_TABS as readonly unknown[]).includes(v);
}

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
  initialTab,
  onEdit,
  onSaved,
  onPlanChange,
}: {
  lib: Library;
  profile: ChildProfile;
  savedId: string | null;
  recent: string[];
  initialTab: ChildTab;
  onEdit: () => void;
  onSaved: (saved: SavedProfile) => void;
  onPlanChange: (ids: string[] | null) => Promise<boolean>;
}) {
  const T = useModule(profileText);
  const C = useModule(childrenText).page;
  const lang = useLang();
  const tabsId = useId();
  const { state: auth } = useSession();
  const canSave = auth.mode === "user";
  const [tab, setTabState] = useState<ChildTab>(initialTab);
  const [visited, setVisited] = useState<ChildTab[]>([initialTab]);
  const [mods, setMods] = useState<Mods>(NO_MODS);
  const [edited, setEdited] = useState<{ key: string; session: Session } | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [materialType, setMaterialType] = useState<MaterialType | null>(null);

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
  const sessionKey = sessionExerciseIds(session).join(".");

  const setTab = (next: ChildTab) => {
    setTabState(next);
    setVisited((v) => (v.includes(next) ? v : [...v, next]));
    // Reiter in der Adresse merken (Neuladen/Teilen), ohne neue Navigation
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", next);
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* Adresse nicht änderbar */
    }
  };

  const edit = (next: Session) => setEdited({ key, session: next });
  const setMod = (patch: Partial<Mods>) => setMods((m) => ({ ...m, ...patch }));
  const kuerzel = profile.kuerzel.trim();
  const age = T.child.years(profile.ageYears);
  const source = { id: savedId, profile };

  // Startwerte der eingebetteten Werkzeuge aus Profil und Stunde
  const themeOk = (id: string | null, a: number) => Boolean(id && themesForAge(lib, a).some((th) => th.id === id));
  const worksheetInitial = (): ArbeitsblattState => {
    const s = applyProfileToWorksheet(
      lib,
      { type: "schwung", age: 6, themeId: null, difficulty: 1, color: true, writingLines: false, font: "andika", seed: 1 },
      profile,
    );
    return { ...s, themeId: s.themeId ?? (themeOk(session.themeId, s.age) ? session.themeId : null) };
  };
  const materialInitial = (): MaterialState => {
    const s = applyProfileToMaterial(
      lib,
      {
        type: materialType ?? suggestedMaterialTypes(lib, profile)[0] ?? "wuerfel",
        age: 6,
        themeId: null,
        domains: [],
        color: true,
        font: "andika",
        seed: 1,
      },
      profile,
    );
    return { ...s, themeId: s.themeId ?? session.themeId };
  };

  const tabLabel = (id: ChildTab) => (id === "hausaufgaben" || id === "bericht" ? C.tabs[id] : T.proposal.tabs[id]);
  // Kopf mit Kürzel nur zur Stunde/Übungsliste drucken – nie auf Blättern für Eltern oder Kinder
  const printHeader = tab === "uebungen" || tab === "stunde";
  const panel = (id: ChildTab, node: () => ReactNode) =>
    visited.includes(id) ? (
      <div
        key={id}
        role="tabpanel"
        id={`${tabsId}-panel-${id}`}
        aria-labelledby={`${tabsId}-${id}`}
        hidden={tab !== id}
        className="min-w-0"
      >
        {node()}
      </div>
    ) : null;

  return (
    <div className="space-y-5">
      {/* Kopf: Kind + Aktionen */}
      <div className={cn("flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between", !printHeader && "no-print")}>
        <div className="flex min-w-0 items-start gap-2">
          <Link
            href={lp(lang, "/app/")}
            aria-label={C.back}
            className="no-print -ml-2 grid size-11 shrink-0 place-items-center rounded-full text-ink hover:bg-surface hover:shadow-chip"
          >
            <ChevronLeft aria-hidden className="size-6" />
          </Link>
          <div className="min-w-0 pt-1">
            <h1 className="text-[1.6rem] font-extrabold leading-tight sm:text-[1.9rem]">
              {kuerzel ? `${kuerzel} · ${age}` : T.proposal.title("")}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {kuerzel ? `${params.duration} min` : T.proposal.meta(age, params.duration)}
              {session.problems.length ? ` · ${session.problems.map((p) => p.label).join(", ")}` : ""}
            </p>
          </div>
        </div>
        <div className="no-print flex flex-wrap items-start gap-2">
          {!savedId && kuerzel ? <ProfileSaver profile={profile} savedId={savedId} session={session} onSaved={onSaved} /> : null}
          <Button variant="secondary" size="sm" onClick={onEdit}>
            <Pencil aria-hidden className="size-4" />
            {T.proposal.editProfile}
          </Button>
        </div>
      </div>

      {!savedId && !kuerzel ? <ProfileSaver profile={profile} savedId={savedId} session={session} onSaved={onSaved} /> : null}

      {/* Reiter */}
      <div role="tablist" aria-label={C.tabsLabel} className="no-print -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {CHILD_TABS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`${tabsId}-${id}`}
            aria-selected={tab === id}
            aria-controls={`${tabsId}-panel-${id}`}
            onClick={() => setTab(id)}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm transition-[background-color,box-shadow,color]",
              tab === id ? "bg-ink font-bold text-white" : "bg-surface font-semibold text-subtle shadow-chip hover:text-ink",
            )}
          >
            {tabLabel(id)}
          </button>
        ))}
      </div>

      {panel("uebungen", () =>
        ready ? (
          <ExercisesTab
            recs={recs}
            inSession={inSession}
            onReplace={(id) => setDismissed((d) => [...d, id])}
            onAdd={(id) => edit(addItem(lib, session, id))}
          />
        ) : (
          <AssistantThinking />
        ),
      )}

      {panel("stunde", () =>
        ready ? (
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
                    title: [session.title, kuerzel].filter(Boolean).join(" · "),
                    input: { profile, params },
                    output: { session },
                  };
                }}
              />
            </div>
          </div>
        ) : (
          <AssistantThinking />
        ),
      )}

      {panel("blaetter", () => (
        <ArbeitsblattTool embedded lib={lib} initial={worksheetInitial()} initialText={null} initialProfile={source} canSave={canSave} />
      ))}

      {panel("material", () => (
        <MaterialTool
          key={`${materialType ?? ""}|${sessionKey}`}
          embedded
          lib={lib}
          initial={materialInitial()}
          initialDoc={null}
          initialProfile={source}
          initialSession={session}
          canSave={canSave}
        />
      ))}

      {panel("hausaufgaben", () =>
        ready ? (
          <ParentsTab
            lib={lib}
            session={session}
            params={params}
            homePlan={profile.homePlan}
            onPlanChange={onPlanChange}
            onOpenWeekPlan={() => {
              setMaterialType("wochenplan");
              setTab("material");
            }}
          />
        ) : (
          <AssistantThinking />
        ),
      )}

      {panel("bericht", () => (
        <BerichtTool
          embedded
          lib={lib}
          initial={applyProfileToReport({ kuerzel: "", audience: "team", entries: [], seed: 1 }, profile)}
          initialText={null}
          initialProfile={source}
          canSave={canSave}
        />
      ))}

      {printHeader ? <p className="no-print text-xs text-muted">{T.proposal.recentNote}</p> : null}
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
