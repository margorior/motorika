"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { useLang, useT } from "@/lib/i18n/client";
import { aiUnavailableMessage } from "@/lib/ai/invoke";
import { MaterialSheets } from "@/components/material/material-sheets";
import { defaultMaterial } from "@/lib/material/defaults";
import { MATERIAL_TYPES, type MaterialDoc, type MaterialType } from "@/lib/material/types";
import { WORKSHEET_FONTS, type WorksheetFont } from "@/lib/worksheets/types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Segmented, Select } from "@/components/ui/form";
import { PrintButton } from "../print-button";
import { ResultStatus } from "../result-status";
import { SaveButton } from "../save-button";
import { useAutoStart, useGenerate } from "../use-generate";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export type MaterialState = {
  type: MaterialType;
  topic: string;
  age: number;
  goal: string;
  color: boolean;
  font: WorksheetFont;
};

export function MaterialTool({
  initial,
  initialDoc,
  autoStart,
  aiEnabled,
  canSave,
}: {
  initial: MaterialState;
  initialDoc: MaterialDoc | null;
  autoStart: boolean;
  aiEnabled: boolean;
  canSave: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const T = t.app.material;
  const [form, setForm] = useState<MaterialState>(initial);
  const [aiDoc, setAiDoc] = useState<MaterialDoc | null>(initialDoc);
  const { state, run } = useGenerate<{ doc: MaterialDoc }>("material");

  const set = <K extends keyof MaterialState>(key: K, value: MaterialState[K]) =>
    setForm((s) => ({ ...s, [key]: value }));

  // KI-Inhalt nur anzeigen, wenn er zur gewählten Materialart passt.
  const doc = aiDoc && aiDoc.type === form.type ? aiDoc : defaultMaterial(form.type, form.topic, lang);
  const options = { color: form.color, font: form.font };

  async function generate() {
    const out = await run({ type: form.type, topic: form.topic, age: form.age, goal: form.goal });
    if (out?.doc) setAiDoc(out.doc);
  }

  useAutoStart(autoStart && aiEnabled && !initialDoc, () => void generate());

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
      <div className="space-y-4 no-print">
        <Card>
          <CardBody className="space-y-5">
            <Field label={T.type} htmlFor="mt-type">
              <Select
                id="mt-type"
                value={form.type}
                onChange={(e) => set("type", e.target.value as MaterialType)}
              >
                {MATERIAL_TYPES.map((m) => (
                  <option key={m} value={m}>
                    {T.types[m]}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={T.topic} htmlFor="mt-topic" optional={t.common.optional}>
              <Input
                id="mt-topic"
                value={form.topic}
                maxLength={80}
                placeholder={T.topicPlaceholder}
                onChange={(e) => set("topic", e.target.value)}
              />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label={T.age} htmlFor="mt-age">
                <Select id="mt-age" value={form.age} onChange={(e) => set("age", Number(e.target.value))}>
                  {AGES.map((a) => (
                    <option key={a} value={a}>
                      {a} {t.common.years}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t.app.arbeitsblatt.font} htmlFor="mt-font">
                <Select
                  id="mt-font"
                  value={form.font}
                  onChange={(e) => set("font", e.target.value as WorksheetFont)}
                >
                  {WORKSHEET_FONTS.map((f) => (
                    <option key={f} value={f}>
                      {t.app.arbeitsblatt.fonts[f]}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label={T.goal} htmlFor="mt-goal" optional={t.common.optional}>
              <Input
                id="mt-goal"
                value={form.goal}
                maxLength={160}
                placeholder={T.goalPlaceholder}
                onChange={(e) => set("goal", e.target.value)}
              />
            </Field>
            <Segmented<"bw" | "color">
              name="mt-color"
              legend={t.app.arbeitsblatt.color}
              value={form.color ? "color" : "bw"}
              onChange={(v) => set("color", v === "color")}
              options={[
                { value: "bw", label: t.app.arbeitsblatt.colorBw },
                { value: "color", label: t.app.arbeitsblatt.colorColor },
              ]}
            />
            <div className="border-t border-line pt-5">
              <Button
                size="lg"
                disabled={state.status === "loading"}
                onClick={() => {
                  if (aiEnabled) void generate();
                  else setAiDoc(null);
                }}
              >
                <Sparkles aria-hidden className="size-4" />
                {state.status === "loading" ? t.common.generating : aiEnabled ? T.submit : T.submitNoAI}
              </Button>
            </div>
          </CardBody>
        </Card>
        <ResultStatus status={state.status} error={state.error} warning={state.warning} />
        {!aiEnabled ? <Alert tone="info">{aiUnavailableMessage(t)}</Alert> : null}
      </div>

      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3 no-print">
          <div>
            <h2 className="text-lg font-semibold">{T.preview}</h2>
            <p className="text-sm text-muted">{T.cutHint}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {canSave ? (
              <SaveButton
                label={T.save}
                getPayload={() => ({
                  kind: "material",
                  title: doc.content.title,
                  input: { ...form },
                  output: { doc, options },
                })}
              />
            ) : null}
            <PrintButton variant="primary" />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[720px]">
          <MaterialSheets doc={doc} options={options} lang={lang} />
        </div>
      </div>
    </div>
  );
}
