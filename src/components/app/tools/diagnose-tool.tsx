"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { useT } from "@/lib/i18n/client";
import { aiUnavailableMessage } from "@/lib/ai/invoke";
import type { DiagnoseInput } from "@/lib/ai/inputs";
import type { DiagnoseOutput } from "@/lib/ai/schemas";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { DiagnoseView } from "@/components/results/diagnose-view";
import { cn } from "@/lib/cn";
import { PrintButton } from "../print-button";
import { AIDisclaimer, ResultStatus } from "../result-status";
import { useAutoStart, useGenerate } from "../use-generate";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function DiagnoseTool({
  initialInput,
  initialOutput,
  autoStart,
  aiEnabled,
}: {
  initialInput: DiagnoseInput;
  initialOutput?: { output: DiagnoseOutput; title: string; generationId: string } | null;
  autoStart: boolean;
  aiEnabled: boolean;
}) {
  const t = useT();
  const T = t.app.diagnosen;
  const QUICK = Object.values(T.quick);
  const [input, setInput] = useState<DiagnoseInput>(initialInput);
  const { state, run } = useGenerate<DiagnoseOutput>("diagnose", initialOutput ?? undefined);
  const canSubmit = aiEnabled && input.diagnosis.trim().length >= 2 && state.status !== "loading";

  useAutoStart(autoStart && aiEnabled && !initialOutput && input.diagnosis.trim().length >= 2, () => void run(input));

  return (
    <div className="space-y-6">
      <Alert tone="warning" className="no-print">
        {T.disclaimer}
      </Alert>
      <Card className="no-print">
        <CardBody>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (canSubmit) void run(input);
            }}
          >
            <fieldset>
              <legend className="mb-1.5 text-sm font-semibold">{T.input}</legend>
              <div className="flex flex-wrap gap-2">
                {QUICK.map((q) => (
                  <button
                    key={q}
                    type="button"
                    aria-pressed={input.diagnosis === q}
                    onClick={() => setInput((s) => ({ ...s, diagnosis: q }))}
                    className={cn(
                      "inline-flex min-h-11 items-center rounded-full px-4 text-sm transition-[background-color,box-shadow,color]",
                      input.diagnosis === q
                        ? "bg-primary-soft font-bold text-primary"
                        : "bg-surface font-semibold text-subtle shadow-chip hover:text-ink",
                    )}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-5 sm:grid-cols-[1fr_200px]">
              <Field label={T.input} htmlFor="dg-input">
                <Input
                  id="dg-input"
                  value={input.diagnosis}
                  maxLength={120}
                  placeholder={T.placeholder}
                  onChange={(e) => setInput((s) => ({ ...s, diagnosis: e.target.value }))}
                />
              </Field>
              <Field label={T.age} htmlFor="dg-age">
                <Select
                  id="dg-age"
                  value={input.age ?? ""}
                  onChange={(e) =>
                    setInput((s) => ({ ...s, age: e.target.value ? Number(e.target.value) : null }))
                  }
                >
                  <option value="">–</option>
                  {AGES.map((a) => (
                    <option key={a} value={a}>
                      {a} {t.common.years}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            {!aiEnabled ? <Alert tone="warning">{aiUnavailableMessage(t)}</Alert> : null}
            <Button type="submit" size="lg" disabled={!canSubmit}>
              <Sparkles aria-hidden className="size-4" />
              {state.status === "loading" ? t.common.generating : T.submit}
            </Button>
          </form>
        </CardBody>
      </Card>

      <ResultStatus status={state.status} error={state.error} warning={state.warning} saved={Boolean(state.generationId)} />

      {state.output ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <AIDisclaimer />
            <PrintButton />
          </div>
          <DiagnoseView data={state.output} />
        </div>
      ) : null}
    </div>
  );
}
