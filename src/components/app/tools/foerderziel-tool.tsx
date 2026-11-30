"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

import { useT } from "@/lib/i18n/client";
import { aiUnavailableMessage } from "@/lib/ai/invoke";
import type { FoerderzielInput } from "@/lib/ai/inputs";
import type { FoerderzielOutput } from "@/lib/ai/schemas";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { FoerderzielView } from "@/components/results/foerderziel-view";
import { PrintButton } from "../print-button";
import { AIDisclaimer, ResultStatus } from "../result-status";
import { useAutoStart, useGenerate } from "../use-generate";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function FoerderzielTool({
  initialInput,
  initialOutput,
  autoStart,
  aiEnabled,
}: {
  initialInput: FoerderzielInput;
  initialOutput?: { output: FoerderzielOutput; title: string; generationId: string } | null;
  autoStart: boolean;
  aiEnabled: boolean;
}) {
  const t = useT();
  const T = t.app.foerderziele;
  const [input, setInput] = useState<FoerderzielInput>(initialInput);
  const { state, run } = useGenerate<FoerderzielOutput>("foerderziel", initialOutput ?? undefined);
  const canSubmit = aiEnabled && input.goal.trim().length >= 3 && state.status !== "loading";

  useAutoStart(autoStart && aiEnabled && !initialOutput && input.goal.trim().length >= 3, () => void run(input));

  return (
    <div className="space-y-6">
      <Card className="no-print">
        <CardBody>
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (canSubmit) void run(input);
            }}
          >
            <div className="grid gap-5 sm:grid-cols-[1fr_200px]">
              <Field label={T.input} htmlFor="fz-goal">
                <Input
                  id="fz-goal"
                  value={input.goal}
                  maxLength={200}
                  placeholder={T.placeholder}
                  onChange={(e) => setInput((s) => ({ ...s, goal: e.target.value }))}
                />
              </Field>
              <Field label={T.age} htmlFor="fz-age">
                <Select
                  id="fz-age"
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
            <div className="flex flex-wrap gap-2">
              {T.suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setInput((st) => ({ ...st, goal: s }))}
                  className="inline-flex min-h-11 items-center rounded-full border border-line-strong bg-surface px-4 text-sm hover:border-primary hover:text-primary"
                >
                  {s}
                </button>
              ))}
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
          <FoerderzielView data={state.output} age={input.age} />
        </div>
      ) : null}
    </div>
  );
}
