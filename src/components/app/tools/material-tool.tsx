"use client";

import { useMemo, useState } from "react";
import { Shuffle, Star } from "lucide-react";

import { useLang, useT } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { materialText } from "@/lib/i18n/modules/material";
import { paramsFromProfile, themesForAge, type ChildProfile, type Session } from "@/lib/engine";
import type { SavedProfile } from "@/lib/data/profiles";
import type { Library } from "@/lib/library/types";
import { MaterialSheets } from "@/components/material/material-sheets";
import { buildMaterialFromLibrary } from "@/lib/material/from-library";
import { isMaterialType, MATERIAL_TYPES, type MaterialDoc, type MaterialType } from "@/lib/material/types";
import { WORKSHEET_FONTS, type WorksheetFont } from "@/lib/worksheets/types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ChipButton, Segmented } from "@/components/ui/form";
import { AssistantThinking, useThinking } from "../assistant-thinking";
import { PrintButton } from "../print-button";
import { SavedProfilePicker } from "../saved-profile-picker";
import { SaveButton } from "../save-button";
import type { ProfileSource } from "./use-tool-sources";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const MAX_GOALS = 3;
/** Materialarten, deren Inhalt aus Übungen der Bibliothek besteht. */
const EXERCISE_TYPES: MaterialType[] = ["wuerfel", "bildkarten", "memory", "domino", "wuerfelspiel", "stationen", "wochenplan"];

export type MaterialState = {
  type: MaterialType;
  age: number;
  /** null = Thema der Stunde bzw. „Überrasch mich“ */
  themeId: string | null;
  /** gewählte Förderziele (Domänen), max. 3 */
  domains: string[];
  color: boolean;
  font: WorksheetFont;
  seed: number;
};

/** Materialarten, die zu den Förderzielen eines Profils passen. */
export function suggestedMaterialTypes(lib: Library, profile: ChildProfile | null): MaterialType[] {
  if (!profile) return [];
  const out: MaterialType[] = [];
  for (const g of profile.goals) {
    for (const mt of lib.templates.domains[g.domain]?.materialTypes ?? []) {
      if (isMaterialType(mt) && !out.includes(mt)) out.push(mt);
    }
  }
  return out;
}

/** Formular aus einem Profil vorbelegen (Alter, Ziele, Thema). */
export function applyProfileToMaterial(lib: Library, state: MaterialState, profile: ChildProfile): MaterialState {
  const themeFits = profile.themeId && themesForAge(lib, profile.ageYears).some((th) => th.id === profile.themeId);
  return {
    ...state,
    age: Math.min(12, Math.max(3, profile.ageYears)),
    domains: profile.goals.map((g) => g.domain).slice(0, MAX_GOALS),
    themeId: themeFits ? profile.themeId : state.themeId,
  };
}

export function MaterialTool({
  lib,
  initial,
  initialDoc,
  initialProfile,
  initialSession,
  canSave,
  embedded = false,
}: {
  /** auf der Kinderseite: ohne Profil-Auswahl */
  embedded?: boolean;
  lib: Library;
  initial: MaterialState;
  /** gespeichertes Material (aus dem Verlauf) – bis zur ersten Änderung angezeigt */
  initialDoc: MaterialDoc | null;
  initialProfile: ProfileSource;
  initialSession: Session | null;
  canSave: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const T = t.app.material;
  const M = useModule(materialText);
  const [form, setForm] = useState<MaterialState>(initial);
  const [profile, setProfile] = useState<ProfileSource>(initialProfile);
  const [session, setSession] = useState<Session | null>(initialSession);
  const [savedDoc, setSavedDoc] = useState<MaterialDoc | null>(initialDoc);

  const update = (patch: Partial<MaterialState>) => {
    setForm((s) => ({ ...s, ...patch }));
    setSavedDoc(null);
  };

  const built = useMemo(
    () =>
      buildMaterialFromLibrary(
        lib,
        {
          type: form.type,
          age: form.age,
          themeId: form.themeId,
          domains: form.domains,
          seed: form.seed,
          params: profile ? paramsFromProfile(profile.profile) : null,
          session,
        },
        { memoryTitle: M.memoryTitle, memoryRule: M.memoryRule },
      ),
    [lib, form.type, form.age, form.themeId, form.domains, form.seed, profile, session, M.memoryTitle, M.memoryRule],
  );
  const doc = savedDoc && savedDoc.type === form.type ? savedDoc : built.doc;
  const options = { color: form.color, font: form.font };
  const done = useThinking(
    `${form.type}|${form.age}|${form.themeId}|${form.domains.join(",")}|${form.seed}|${profile?.id ?? (profile ? "p" : "")}`,
  );

  const suggested = suggestedMaterialTypes(lib, profile?.profile ?? null);
  const themes = themesForAge(lib, form.age);
  const selectedTheme = form.themeId ? lib.templates.themes.find((th) => th.id === form.themeId) : undefined;
  const shownThemes = selectedTheme && !themes.includes(selectedTheme) ? [...themes, selectedTheme] : themes;
  const usesExercises = EXERCISE_TYPES.includes(form.type);
  const fromSession = Boolean(session) && (form.type === "stationen" || form.type === "wochenplan");

  function pickProfile(saved: SavedProfile | null) {
    setSession(null);
    setSavedDoc(null);
    if (!saved) {
      setProfile(null);
      return;
    }
    setProfile({ id: saved.id, profile: saved.profile });
    setForm((s) => applyProfileToMaterial(lib, s, saved.profile));
  }

  function toggleDomain(id: string) {
    const has = form.domains.includes(id);
    if (!has && form.domains.length >= MAX_GOALS) return;
    update({ domains: has ? form.domains.filter((d) => d !== id) : [...form.domains, id] });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <div className="space-y-4 no-print">
        <Card>
          <CardBody className="space-y-6">
            {embedded ? null : <SavedProfilePicker value={profile?.id ?? null} onPick={pickProfile} />}
            {!embedded && profile && profile.profile.kuerzel ? (
              <p className="-mt-3 text-xs text-muted">{M.profileApplied(profile.profile.kuerzel)}</p>
            ) : null}

            <fieldset>
              <legend className="mb-2 block text-sm font-bold text-ink">{T.type}</legend>
              <div className="flex flex-wrap gap-2">
                {MATERIAL_TYPES.map((mt) => (
                  <ChipButton key={mt} active={form.type === mt} onClick={() => update({ type: mt })}>
                    {T.types[mt]}
                    {suggested.includes(mt) ? (
                      <>
                        <Star aria-hidden className="ml-1.5 size-3.5 fill-current text-primary" />
                        <span className="sr-only"> ({M.suggested})</span>
                      </>
                    ) : null}
                  </ChipButton>
                ))}
              </div>
              {suggested.length ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                  <Star aria-hidden className="size-3.5 fill-current text-primary" />
                  {M.suggested}
                </p>
              ) : null}
              <p className="mt-2 text-sm text-subtle">{M.typeHints[form.type]}</p>
            </fieldset>

            {fromSession ? <Alert tone="success">{M.fromSession}</Alert> : null}

            <Segmented<number>
              name="mt-age"
              legend={`${T.age} (${t.common.years})`}
              value={form.age}
              onChange={(v) => update({ age: v })}
              options={AGES.map((a) => ({ value: a, label: String(a) }))}
            />

            <fieldset>
              <legend className="mb-2 block text-sm font-bold text-ink">{M.theme}</legend>
              <div className="flex flex-wrap gap-2">
                <ChipButton active={form.themeId === null} onClick={() => update({ themeId: null })}>
                  {M.themeAuto}
                </ChipButton>
                {shownThemes.map((th) => (
                  <ChipButton key={th.id} active={form.themeId === th.id} onClick={() => update({ themeId: th.id })}>
                    {th.name}
                  </ChipButton>
                ))}
              </div>
            </fieldset>

            {usesExercises && !fromSession ? (
              <fieldset>
                <legend className="mb-1 block text-sm font-bold text-ink">{M.goals}</legend>
                <p className="mb-2 text-xs text-muted">{M.goalsHint}</p>
                <div className="flex flex-wrap gap-2">
                  {lib.taxonomy.domains.map((d) => {
                    const active = form.domains.includes(d.id);
                    return (
                      <ChipButton
                        key={d.id}
                        active={active}
                        disabled={!active && form.domains.length >= MAX_GOALS}
                        className="disabled:cursor-not-allowed disabled:opacity-55"
                        onClick={() => toggleDomain(d.id)}
                      >
                        {d.label}
                      </ChipButton>
                    );
                  })}
                </div>
              </fieldset>
            ) : null}

            <div className="space-y-5 border-t border-line pt-5">
              <p className="text-sm font-extrabold text-ink">{M.options}</p>
              <Segmented<WorksheetFont>
                name="mt-font"
                legend={t.app.arbeitsblatt.font}
                value={form.font}
                onChange={(v) => setForm((s) => ({ ...s, font: v }))}
                options={WORKSHEET_FONTS.map((f) => ({ value: f, label: t.app.arbeitsblatt.fonts[f] }))}
              />
              <Segmented<"bw" | "color">
                name="mt-color"
                legend={t.app.arbeitsblatt.color}
                value={form.color ? "color" : "bw"}
                onChange={(v) => setForm((s) => ({ ...s, color: v === "color" }))}
                options={[
                  { value: "bw", label: t.app.arbeitsblatt.colorBw },
                  { value: "color", label: t.app.arbeitsblatt.colorColor },
                ]}
              />
            </div>

            {usesExercises || form.themeId === null ? (
              <div className="border-t border-line pt-5">
                <Button variant="secondary" onClick={() => update({ seed: form.seed + 1 })}>
                  <Shuffle aria-hidden className="size-4" />
                  {T.newVariant}
                </Button>
              </div>
            ) : null}
          </CardBody>
        </Card>
      </div>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3 no-print">
          <div>
            <h2 className="text-lg font-extrabold">{T.preview}</h2>
            <p className="text-sm text-muted">{T.cutHint}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canSave ? (
              <SaveButton
                label={T.save}
                getPayload={() => ({
                  kind: "material",
                  title: doc.content.title,
                  input: { ...form, themeId: form.themeId ?? built.theme.id },
                  output: { doc, options },
                })}
              />
            ) : null}
            <PrintButton variant="primary" />
          </div>
        </div>
        {done ? (
          <div className="mx-auto w-full max-w-[720px]">
            <MaterialSheets doc={doc} options={options} lang={lang} />
          </div>
        ) : (
          <AssistantThinking className="no-print" />
        )}
      </div>
    </div>
  );
}
