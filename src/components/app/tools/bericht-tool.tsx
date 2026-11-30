"use client";

import { useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";

import { useT } from "@/lib/i18n/client";
import { aiUnavailableMessage } from "@/lib/ai/invoke";
import type { BerichtInput } from "@/lib/ai/inputs";
import type { BerichtOutput } from "@/lib/ai/schemas";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { BerichtView, berichtToText } from "@/components/results/bericht-view";
import { PrintButton } from "../print-button";
import { AIDisclaimer, ResultStatus } from "../result-status";
import { useGenerate } from "../use-generate";

const AGES = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

// Gleiche Regel wie serverseitig (src/lib/privacy/pii.ts → isValidKuerzel)
function kuerzelOk(v: string) {
  const s = v.replace(/\s+/g, "");
  const letters = s.replace(/[.\-]/g, "").length;
  return s.length >= 1 && s.length <= 6 && /^[A-ZÄÖÜ.\-]+$/.test(s) && letters >= 1 && letters <= 4;
}

export function BerichtTool({
  initialInput,
  initialOutput,
  aiEnabled,
}: {
  initialInput: BerichtInput;
  initialOutput?: { output: BerichtOutput; title: string; generationId: string } | null;
  aiEnabled: boolean;
}) {
  const t = useT();
  const T = t.app.dokumentation;
  const [input, setInput] = useState<BerichtInput>(initialInput);
  const [copied, setCopied] = useState(false);
  const { state, run } = useGenerate<BerichtOutput>("bericht", initialOutput ?? undefined);
  const set = <K extends keyof BerichtInput>(key: K, value: BerichtInput[K]) =>
    setInput((s) => ({ ...s, [key]: value }));

  const kuerzelValid = kuerzelOk(input.kuerzel);
  const canSubmit =
    aiEnabled && kuerzelValid && input.notes.trim().length >= 10 && state.status !== "loading";

  async function copy() {
    if (!state.output) return;
    try {
      await navigator.clipboard.writeText(berichtToText(state.output, t));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <Alert tone="privacy" title={T.gdprTitle} className="no-print">
        {T.gdprText}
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
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label={T.kuerzel} htmlFor="db-kuerzel" hint={kuerzelValid || !input.kuerzel ? T.kuerzelHint : undefined}>
                <Input
                  id="db-kuerzel"
                  value={input.kuerzel}
                  maxLength={8}
                  autoComplete="off"
                  aria-invalid={input.kuerzel ? !kuerzelValid : undefined}
                  placeholder="K.M."
                  onChange={(e) => set("kuerzel", e.target.value.toUpperCase())}
                />
                {input.kuerzel && !kuerzelValid ? (
                  <p className="mt-1.5 text-xs font-medium text-danger">{T.kuerzelInvalid}</p>
                ) : null}
              </Field>
              <Field label={T.age} htmlFor="db-age">
                <Select id="db-age" value={input.age} onChange={(e) => set("age", Number(e.target.value))}>
                  {AGES.map((a) => (
                    <option key={a} value={a}>
                      {a} {t.common.years}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={T.reportType} htmlFor="db-type">
                <Select
                  id="db-type"
                  value={input.reportType}
                  onChange={(e) => set("reportType", e.target.value as BerichtInput["reportType"])}
                >
                  {Object.entries(T.reportTypes).map(([v, label]) => (
                    <option key={v} value={v}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label={T.period} htmlFor="db-period" optional={t.common.optional}>
              <Input
                id="db-period"
                value={input.period}
                maxLength={120}
                placeholder={T.periodPlaceholder}
                onChange={(e) => set("period", e.target.value)}
              />
            </Field>
            <Field label={T.notes} htmlFor="db-notes" hint={t.app.privacyHint}>
              <Textarea
                id="db-notes"
                value={input.notes}
                maxLength={5000}
                className="min-h-48 font-mono text-sm"
                placeholder={T.notesPlaceholder}
                onChange={(e) => set("notes", e.target.value)}
              />
            </Field>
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
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => void copy()}>
                {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                {copied ? t.common.copied : T.copyText}
              </Button>
              <PrintButton />
            </div>
          </div>
          <BerichtView
            data={state.output}
            meta={`${input.kuerzel} · ${input.age} ${t.common.years}${input.period ? ` · ${input.period}` : ""}`}
          />
        </div>
      ) : null}
    </div>
  );
}
