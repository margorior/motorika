"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { useT } from "@/lib/i18n/client";
import { aiUnavailableMessage } from "@/lib/ai/invoke";
import type { StundeInput } from "@/lib/ai/inputs";
import type { StundeOutput } from "@/lib/ai/schemas";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Segmented, Select, Textarea } from "@/components/ui/form";
import { StundeView } from "@/components/results/stunde-view";
import { PrintButton } from "../print-button";
import { AIDisclaimer, ResultStatus } from "../result-status";
import { useAutoStart, useGenerate } from "../use-generate";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DURATIONS = [30, 45, 60, 90];

export function StundeTool({
  initialInput,
  initialOutput,
  autoStart,
  aiEnabled,
}: {
  initialInput: StundeInput;
  initialOutput?: { output: StundeOutput; title: string; generationId: string } | null;
  autoStart: boolean;
  aiEnabled: boolean;
}) {
  const t = useT();
  const T = t.app.stunde;
  const [input, setInput] = useState<StundeInput>(initialInput);
  const { state, run } = useGenerate<StundeOutput>("stunde", initialOutput ?? undefined);
  const set = <K extends keyof StundeInput>(key: K, value: StundeInput[K]) =>
    setInput((s) => ({ ...s, [key]: value }));

  useAutoStart(autoStart && aiEnabled && !initialOutput, () => void run(input));

  const meta = [
    `${input.age} ${t.common.years}`,
    input.setting === "einzel" ? T.settingIndividual : `${T.settingGroup} (${input.groupSize})`,
    input.topic,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="space-y-6">
      <Card className="no-print">
        <CardBody>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              void run(input);
            }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={T.age} htmlFor="st-age">
                <Select id="st-age" value={input.age} onChange={(e) => set("age", Number(e.target.value))}>
                  {AGES.map((a) => (
                    <option key={a} value={a}>
                      {a} {t.common.years}
                    </option>
                  ))}
                </Select>
              </Field>
              <Segmented
                name="st-duration"
                legend={T.duration}
                value={input.duration}
                onChange={(v) => set("duration", v)}
                options={DURATIONS.map((d) => ({ value: d, label: `${d} ${t.common.minutes}` }))}
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Segmented
                name="st-setting"
                legend={T.setting}
                value={input.setting}
                onChange={(v) => set("setting", v)}
                options={[
                  { value: "einzel", label: T.settingIndividual },
                  { value: "gruppe", label: T.settingGroup },
                ]}
              />
              {input.setting === "gruppe" ? (
                <Field label={T.groupSize} htmlFor="st-group">
                  <Input
                    id="st-group"
                    type="number"
                    min={2}
                    max={15}
                    value={input.groupSize}
                    onChange={(e) => set("groupSize", Math.min(15, Math.max(2, Number(e.target.value) || 2)))}
                  />
                </Field>
              ) : null}
            </div>
            <Segmented
              name="st-discipline"
              legend={T.discipline}
              value={input.discipline}
              onChange={(v) => set("discipline", v)}
              options={[
                { value: "psychomotorik", label: T.disciplines.psychomotorik },
                { value: "ergotherapie", label: T.disciplines.ergotherapie },
                { value: "beides", label: T.disciplines.beides },
              ]}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={T.topic} htmlFor="st-topic" optional={t.common.optional}>
                <Input
                  id="st-topic"
                  value={input.topic}
                  maxLength={200}
                  placeholder={T.topicPlaceholder}
                  onChange={(e) => set("topic", e.target.value)}
                />
              </Field>
              <Field label={T.space} htmlFor="st-space" optional={t.common.optional}>
                <Input
                  id="st-space"
                  value={input.space}
                  maxLength={200}
                  placeholder={T.spacePlaceholder}
                  onChange={(e) => set("space", e.target.value)}
                />
              </Field>
            </div>
            <Field label={T.goals} htmlFor="st-goals" optional={t.common.optional} hint={t.app.privacyHint}>
              <Textarea
                id="st-goals"
                value={input.goals}
                maxLength={400}
                className="min-h-20"
                placeholder={T.goalsPlaceholder}
                onChange={(e) => set("goals", e.target.value)}
              />
            </Field>
            {!aiEnabled ? <Alert tone="warning">{aiUnavailableMessage(t)}</Alert> : null}
            <Button type="submit" size="lg" disabled={!aiEnabled || state.status === "loading"}>
              <Sparkles aria-hidden className="size-4" />
              {state.status === "loading" ? t.common.generating : T.submit}
            </Button>
          </form>
        </CardBody>
      </Card>

      <ResultStatus
        status={state.status}
        error={state.error}
        warning={state.warning}
        saved={Boolean(state.generationId)}
      />

      {state.output ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <AIDisclaimer />
            <PrintButton />
          </div>
          <StundeView data={state.output} meta={meta} />
        </div>
      ) : null}
    </div>
  );
}
