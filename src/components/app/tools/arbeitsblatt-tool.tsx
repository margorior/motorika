"use client";

import { useState } from "react";
import { Shuffle, Sparkles } from "lucide-react";

import { useLang, useT } from "@/lib/i18n/client";
import { aiUnavailableMessage } from "@/lib/ai/invoke";
import { WorksheetSheet } from "@/components/worksheet/worksheet-sheet";
import { defaultWorksheetText } from "@/lib/worksheets/defaults";
import {
  WORKSHEET_FONTS,
  WORKSHEET_TYPES,
  type Difficulty,
  type WorksheetFont,
  type WorksheetOptions,
  type WorksheetText,
  type WorksheetType,
} from "@/lib/worksheets/types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Segmented, Select } from "@/components/ui/form";
import { PrintButton } from "../print-button";
import { ResultStatus } from "../result-status";
import { SaveButton } from "../save-button";
import { useAutoStart, useGenerate } from "../use-generate";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10];

export type ArbeitsblattState = {
  type: WorksheetType;
  age: number;
  topic: string;
  goal: string;
  difficulty: Difficulty;
  color: boolean;
  writingLines: boolean;
  font: WorksheetFont;
  seed: number;
};

export function ArbeitsblattTool({
  initial,
  initialText,
  autoStart,
  aiEnabled,
  canSave,
}: {
  initial: ArbeitsblattState;
  initialText: WorksheetText | null;
  autoStart: boolean;
  aiEnabled: boolean;
  canSave: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const T = t.app.arbeitsblatt;
  const [form, setForm] = useState<ArbeitsblattState>(initial);
  // null = Standardtext passend zu Art und Thema (abgeleitet, kein Effekt nötig)
  const [customText, setCustomText] = useState<WorksheetText | null>(initialText);
  const { state, run } = useGenerate<{ text: WorksheetText }>("arbeitsblatt");

  const set = <K extends keyof ArbeitsblattState>(key: K, value: ArbeitsblattState[K]) =>
    setForm((s) => ({ ...s, [key]: value }));

  const text = customText ?? defaultWorksheetText(form.type, form.topic, lang);
  const options: WorksheetOptions = {
    type: form.type,
    age: form.age,
    difficulty: form.difficulty,
    color: form.color,
    writingLines: form.writingLines,
    font: form.font,
    seed: form.seed,
  };

  async function generate() {
    const out = await run({
      type: form.type,
      age: form.age,
      topic: form.topic,
      goal: form.goal,
      difficulty: form.difficulty,
    });
    if (out?.text) setCustomText(out.text);
  }

  useAutoStart(autoStart && aiEnabled && !initialText, () => void generate());

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className="space-y-4 no-print">
        <Card>
          <CardBody className="space-y-5">
            <Field label={T.type} htmlFor="ab-type">
              <Select
                id="ab-type"
                value={form.type}
                onChange={(e) => {
                  set("type", e.target.value as WorksheetType);
                  setCustomText(null);
                }}
              >
                {WORKSHEET_TYPES.map((wt) => (
                  <option key={wt} value={wt}>
                    {T.types[wt]}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={T.age} htmlFor="ab-age">
                <Select id="ab-age" value={form.age} onChange={(e) => set("age", Number(e.target.value))}>
                  {AGES.map((a) => (
                    <option key={a} value={a}>
                      {a} {t.common.years}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={T.font} htmlFor="ab-font">
                <Select
                  id="ab-font"
                  value={form.font}
                  onChange={(e) => set("font", e.target.value as WorksheetFont)}
                >
                  {WORKSHEET_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {T.fonts[f]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label={T.topic} htmlFor="ab-topic" optional={t.common.optional}>
              <Input
                id="ab-topic"
                value={form.topic}
                maxLength={80}
                placeholder={T.topicPlaceholder}
                onChange={(e) => set("topic", e.target.value)}
              />
            </Field>
            <Field label={T.goal} htmlFor="ab-goal" optional={t.common.optional}>
              <Input
                id="ab-goal"
                value={form.goal}
                maxLength={160}
                placeholder={T.goalPlaceholder}
                onChange={(e) => set("goal", e.target.value)}
              />
            </Field>
            <Segmented<Difficulty>
              name="ab-difficulty"
              legend={T.difficulty}
              value={form.difficulty}
              onChange={(v) => set("difficulty", v)}
              options={([1, 2, 3] as const).map((d) => ({ value: d, label: T.difficulties[d] }))}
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
            <div className="flex flex-wrap gap-2 border-t border-line pt-5">
              <Button
                size="lg"
                disabled={state.status === "loading"}
                onClick={() => {
                  if (aiEnabled) void generate();
                  else setCustomText(null);
                }}
              >
                <Sparkles aria-hidden className="size-4" />
                {state.status === "loading" ? t.common.generating : aiEnabled ? T.submit : T.submitNoAI}
              </Button>
              <Button variant="secondary" onClick={() => set("seed", form.seed + 1)}>
                <Shuffle aria-hidden className="size-4" />
                {T.newVariant}
              </Button>
            </div>
          </CardBody>
        </Card>

        <ResultStatus status={state.status} error={state.error} warning={state.warning} />
        {!aiEnabled ? <Alert tone="info">{aiUnavailableMessage(t)}</Alert> : null}

        <details className="rounded-[var(--radius-card)] border border-line bg-surface p-4">
          <summary className="cursor-pointer text-sm font-semibold">{T.editTexts}</summary>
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
          <h2 className="text-lg font-semibold">{T.preview}</h2>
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
        <div className="mx-auto w-full max-w-[720px]">
          <WorksheetSheet options={options} text={text} lang={lang} />
        </div>
      </div>
    </div>
  );
}
