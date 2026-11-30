"use client";

import { useState } from "react";
import { Shuffle, Star } from "lucide-react";

import { useLang, useT } from "@/lib/i18n/client";
import { useModule } from "@/lib/i18n/module";
import { worksheetText } from "@/lib/i18n/modules/worksheet";
import { themesForAge, type ChildProfile } from "@/lib/engine";
import type { SavedProfile } from "@/lib/data/profiles";
import type { Library } from "@/lib/library/types";
import { WorksheetSheet } from "@/components/worksheet/worksheet-sheet";
import { WORKSHEET_TYPE_GOALS, WORKSHEET_TYPE_GOALS_FR, worksheetTextFor } from "@/lib/worksheets/defaults";
import {
  isWorksheetType,
  WORKSHEET_FONTS,
  WORKSHEET_TYPES,
  type Difficulty,
  type WorksheetFont,
  type WorksheetOptions,
  type WorksheetText,
  type WorksheetType,
} from "@/lib/worksheets/types";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ChipButton, Field, Input, Segmented } from "@/components/ui/form";
import { AssistantThinking, useThinking } from "../assistant-thinking";
import { PrintButton } from "../print-button";
import { SavedProfilePicker } from "../saved-profile-picker";
import { SaveButton } from "../save-button";
import type { ProfileSource } from "./use-tool-sources";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10] as const;

export type ArbeitsblattState = {
  type: WorksheetType;
  age: number;
  /** Thema aus templates.themes; null = ohne Thema */
  themeId: string | null;
  difficulty: Difficulty;
  color: boolean;
  writingLines: boolean;
  font: WorksheetFont;
  seed: number;
};

/** Blattarten, die zu den Förderzielen eines Profils passen (Reihenfolge der Ziele). */
export function suggestedWorksheetTypes(lib: Library, profile: ChildProfile | null): WorksheetType[] {
  if (!profile) return [];
  const out: WorksheetType[] = [];
  for (const g of profile.goals) {
    for (const wt of lib.templates.domains[g.domain]?.worksheetTypes ?? []) {
      if (isWorksheetType(wt) && !out.includes(wt)) out.push(wt);
    }
  }
  return out;
}

/** Formular aus einem Profil vorbelegen (Alter, passende Blattart, Thema, Schwierigkeit). */
export function applyProfileToWorksheet(
  lib: Library,
  state: ArbeitsblattState,
  profile: ChildProfile,
): ArbeitsblattState {
  const age = Math.min(10, Math.max(3, profile.ageYears));
  const suggested = suggestedWorksheetTypes(lib, profile);
  const themeFits = profile.themeId && themesForAge(lib, age).some((th) => th.id === profile.themeId);
  const level = profile.goals[0]?.level;
  return {
    ...state,
    age,
    type: suggested[0] ?? state.type,
    themeId: themeFits ? profile.themeId : state.themeId,
    difficulty: level === "altersgemaess" ? 2 : 1,
  };
}

export function ArbeitsblattTool({
  lib,
  initial,
  initialText,
  initialProfile,
  canSave,
  embedded = false,
}: {
  /** auf der Kinderseite: ohne Profil-Auswahl */
  embedded?: boolean;
  lib: Library;
  initial: ArbeitsblattState;
  initialText: WorksheetText | null;
  initialProfile: ProfileSource;
  canSave: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const T = t.app.arbeitsblatt;
  const W = useModule(worksheetText);
  const [form, setForm] = useState<ArbeitsblattState>(initial);
  const [profile, setProfile] = useState<ProfileSource>(initialProfile);
  // null = Text aus Blattart und Thema (abgeleitet); sonst von Hand angepasst
  const [customText, setCustomText] = useState<WorksheetText | null>(initialText);
  const done = useThinking(`${form.seed}|${profile?.id ?? (profile ? "current" : "")}`);

  const set = <K extends keyof ArbeitsblattState>(key: K, value: ArbeitsblattState[K]) =>
    setForm((s) => ({ ...s, [key]: value }));

  const theme = form.themeId ? (lib.templates.themes.find((th) => th.id === form.themeId) ?? null) : null;
  const text = customText ?? worksheetTextFor(form.type, theme, lang);
  const options: WorksheetOptions = {
    type: form.type,
    age: form.age,
    difficulty: form.difficulty,
    color: form.color,
    writingLines: form.writingLines,
    font: form.font,
    seed: form.seed,
  };
  const suggested = suggestedWorksheetTypes(lib, profile?.profile ?? null);
  const themes = themesForAge(lib, form.age);
  const shownThemes = theme && !themes.includes(theme) ? [...themes, theme] : themes;
  const goals = lang === "fr" ? WORKSHEET_TYPE_GOALS_FR : WORKSHEET_TYPE_GOALS;

  function pickProfile(saved: SavedProfile | null) {
    if (!saved) {
      setProfile(null);
      return;
    }
    setProfile({ id: saved.id, profile: saved.profile });
    setForm((s) => applyProfileToWorksheet(lib, s, saved.profile));
    setCustomText(null);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <div className="space-y-4 no-print">
        <Card>
          <CardBody className="space-y-6">
            {embedded ? null : <SavedProfilePicker value={profile?.id ?? null} onPick={pickProfile} />}
            {!embedded && profile && profile.profile.kuerzel ? (
              <p className="-mt-3 text-xs text-muted">{W.profileApplied(profile.profile.kuerzel)}</p>
            ) : null}

            <fieldset>
              <legend className="mb-2 block text-sm font-bold text-ink">{T.type}</legend>
              <div className="flex flex-wrap gap-2">
                {WORKSHEET_TYPES.map((wt) => {
                  const isSuggested = suggested.includes(wt);
                  return (
                    <ChipButton
                      key={wt}
                      active={form.type === wt}
                      onClick={() => {
                        set("type", wt);
                        setCustomText(null);
                      }}
                    >
                      {T.types[wt]}
                      {isSuggested ? (
                        <>
                          <Star aria-hidden className="ml-1.5 size-3.5 fill-current text-primary" />
                          <span className="sr-only"> ({W.suggested})</span>
                        </>
                      ) : null}
                    </ChipButton>
                  );
                })}
              </div>
              {suggested.length ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                  <Star aria-hidden className="size-3.5 fill-current text-primary" />
                  {W.suggested}
                </p>
              ) : null}
              <p className="mt-2 text-sm text-subtle">
                <span className="font-semibold text-ink">{W.typeGoal}: </span>
                {goals[form.type]}
              </p>
            </fieldset>

            <Segmented<number>
              name="ab-age"
              legend={`${T.age} (${t.common.years})`}
              value={form.age}
              onChange={(v) => set("age", v)}
              options={AGES.map((a) => ({ value: a, label: String(a) }))}
            />

            <fieldset>
              <legend className="mb-2 block text-sm font-bold text-ink">{W.theme}</legend>
              <div className="flex flex-wrap gap-2">
                <ChipButton
                  active={form.themeId === null}
                  onClick={() => {
                    set("themeId", null);
                    setCustomText(null);
                  }}
                >
                  {W.themeNone}
                </ChipButton>
                {shownThemes.map((th) => (
                  <ChipButton
                    key={th.id}
                    active={form.themeId === th.id}
                    onClick={() => {
                      set("themeId", th.id);
                      setCustomText(null);
                    }}
                  >
                    {th.name}
                  </ChipButton>
                ))}
              </div>
            </fieldset>

            <Segmented<Difficulty>
              name="ab-difficulty"
              legend={T.difficulty}
              value={form.difficulty}
              onChange={(v) => set("difficulty", v)}
              options={([1, 2, 3] as const).map((d) => ({ value: d, label: T.difficulties[d] }))}
            />

            <div className="space-y-5 border-t border-line pt-5">
              <p className="text-sm font-extrabold text-ink">{W.options}</p>
              <Segmented<WorksheetFont>
                name="ab-font"
                legend={T.font}
                value={form.font}
                onChange={(v) => set("font", v)}
                options={WORKSHEET_FONTS.map((f) => ({ value: f, label: T.fonts[f] }))}
              />
              <Segmented<"on" | "off">
                name="ab-lines"
                legend={T.lines}
                value={form.writingLines ? "on" : "off"}
                onChange={(v) => set("writingLines", v === "on")}
                options={[
                  { value: "on", label: T.linesOn },
                  { value: "off", label: T.linesOff },
                ]}
              />
              <Segmented<"bw" | "color">
                name="ab-color"
                legend={T.color}
                value={form.color ? "color" : "bw"}
                onChange={(v) => set("color", v === "color")}
                options={[
                  { value: "bw", label: T.colorBw },
                  { value: "color", label: T.colorColor },
                ]}
              />
            </div>

            <div className="border-t border-line pt-5">
              <Button variant="secondary" onClick={() => set("seed", form.seed + 1)}>
                <Shuffle aria-hidden className="size-4" />
                {T.newVariant}
              </Button>
            </div>
          </CardBody>
        </Card>

        <details className="rounded-[var(--radius-card)] bg-surface p-4 shadow-soft">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">{T.editTexts}</summary>
          <div className="mt-4 space-y-4">
            <Field label={T.fieldTitle} htmlFor="ab-title">
              <Input
                id="ab-title"
                value={text.title}
                maxLength={60}
                onChange={(e) => setCustomText({ ...text, title: e.target.value })}
              />
            </Field>
            <Field label={T.fieldInstruction} htmlFor="ab-instruction">
              <Input
                id="ab-instruction"
                value={text.instruction}
                maxLength={160}
                onChange={(e) => setCustomText({ ...text, instruction: e.target.value })}
              />
            </Field>
          </div>
        </details>
      </div>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3 no-print">
          <h2 className="text-lg font-extrabold">{T.preview}</h2>
          <div className="flex flex-wrap gap-2">
            {canSave ? (
              <SaveButton
                label={T.save}
                getPayload={() => ({
                  kind: "arbeitsblatt",
                  title: text.title,
                  input: { ...form },
                  output: { text, options },
                })}
              />
            ) : null}
            <PrintButton variant="primary" />
          </div>
        </div>
        {done ? (
          <div className="mx-auto w-full max-w-[720px]">
            <WorksheetSheet options={options} text={text} lang={lang} />
          </div>
        ) : (
          <AssistantThinking className="no-print" />
        )}
      </div>
    </div>
  );
}
