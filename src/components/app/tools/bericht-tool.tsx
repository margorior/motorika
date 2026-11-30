"use client";

import { useState } from "react";
import { Check, Copy, FileText, RefreshCw, X } from "lucide-react";

import { useLang, useT } from "@/lib/i18n/client";
import { formatDate } from "@/lib/i18n";
import { useModule } from "@/lib/i18n/module";
import { reportText } from "@/lib/i18n/modules/report";
import { composeReport, type ChildProfile, type ReportAudience, type ReportEntry } from "@/lib/engine";
import type { SavedProfile } from "@/lib/data/profiles";
import type { Library, ReportEvolution, ReportLevel } from "@/lib/library/types";
import { isValidKuerzel, sanitizeInput } from "@/lib/privacy/pii";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ChipButton, Field, Input, Segmented, Textarea } from "@/components/ui/form";
import { ReportDocument } from "@/components/results/bericht-view";
import { AssistantThinking, useThinking } from "../assistant-thinking";
import { PrintButton } from "../print-button";
import { SavedProfilePicker } from "../saved-profile-picker";
import { SaveButton } from "../save-button";
import type { ProfileSource } from "./use-tool-sources";

export const MAX_REPORT_DOMAINS = 6;
const LEVELS: ReportLevel[] = ["erreicht", "teilweise", "noch_nicht"];
const EVOLUTIONS: Array<ReportEvolution | "none"> = ["none", "verbessert", "stabil", "rueckschritt"];

export type ReportState = {
  kuerzel: string;
  audience: ReportAudience;
  entries: ReportEntry[];
  seed: number;
};

/** Startwerte aus einem Profil: Kürzel und Förderziele (Stand aus dem Profil abgeleitet). */
export function applyProfileToReport(state: ReportState, profile: ChildProfile): ReportState {
  const levelOf = (l: ChildProfile["goals"][number]["level"]): ReportLevel =>
    l === "deutlich_unter" ? "noch_nicht" : l === "etwas_unter" ? "teilweise" : "erreicht";
  const kuerzel = profile.kuerzel.trim().toUpperCase();
  return {
    ...state,
    kuerzel: isValidKuerzel(kuerzel) ? kuerzel : state.kuerzel,
    entries: profile.goals.length
      ? profile.goals.slice(0, MAX_REPORT_DOMAINS).map((g) => ({ domain: g.domain, level: levelOf(g.level), evolution: null, note: "" }))
      : state.entries,
  };
}

export function BerichtTool({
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
  initial: ReportState;
  /** gespeicherter (ggf. bearbeiteter) Text aus dem Verlauf */
  initialText: string | null;
  initialProfile: ProfileSource;
  canSave: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const R = useModule(reportText);
  const T = t.app.dokumentation;
  const [form, setForm] = useState<ReportState>(initial);
  const [profile, setProfile] = useState<ProfileSource>(initialProfile);
  const [text, setText] = useState<string | null>(initialText);
  const [runId, setRunId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const done = useThinking(runId);

  const kuerzel = form.kuerzel.trim();
  const kuerzelValid = !kuerzel || isValidKuerzel(kuerzel);
  const domainLabel = (id: string) => lib.taxonomy.domains.find((d) => d.id === id)?.label ?? id;
  const title = `${R.reportTitle[form.audience]}${kuerzel && kuerzelValid ? ` – ${kuerzel}` : ""}`;
  const [today] = useState(() => formatDate(new Date(), lang));

  const findings = text ? sanitizeInput({ text }).findings : [];
  const piiItems = findings.map((f) => `${f.count}× ${t.app.piiTypes[f.type]}`).join(", ");

  const setEntry = (domain: string, patch: Partial<ReportEntry>) =>
    setForm((s) => ({ ...s, entries: s.entries.map((e) => (e.domain === domain ? { ...e, ...patch } : e)) }));

  function toggleDomain(id: string) {
    setForm((s) => {
      if (s.entries.some((e) => e.domain === id)) return { ...s, entries: s.entries.filter((e) => e.domain !== id) };
      if (s.entries.length >= MAX_REPORT_DOMAINS) return s;
      return { ...s, entries: [...s.entries, { domain: id, level: "teilweise", evolution: null, note: "" }] };
    });
  }

  function compose(seed: number) {
    if (!form.entries.length || !kuerzelValid) return;
    const res = composeReport(
      lib,
      { kind: kuerzel && kuerzelValid ? kuerzel : "", audience: form.audience, entries: form.entries, seed },
      { recommendations: R.recommendations },
    );
    setForm((s) => ({ ...s, seed }));
    setText(res.text);
    setRunId((n) => (n ?? 0) + 1);
  }

  function pickProfile(saved: SavedProfile | null) {
    if (!saved) {
      setProfile(null);
      return;
    }
    setProfile({ id: saved.id, profile: saved.profile });
    setForm((s) => applyProfileToReport(s, saved.profile));
  }

  async function copy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(`${title}\n\n${text}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <Alert tone="privacy" title={R.gdprTitle} className="no-print">
        {R.gdprText}
      </Alert>

      <Card className="no-print">
        <CardBody className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            {embedded ? null : <SavedProfilePicker value={profile?.id ?? null} onPick={pickProfile} />}
            <Field
              label={T.kuerzel}
              htmlFor="db-kuerzel"
              optional={t.common.optional}
              hint={kuerzelValid ? `${T.kuerzelHint} ${R.kuerzelOptional}` : undefined}
            >
              <Input
                id="db-kuerzel"
                value={form.kuerzel}
                maxLength={8}
                autoComplete="off"
                aria-invalid={!kuerzelValid || undefined}
                placeholder="K.M."
                onChange={(e) => setForm((s) => ({ ...s, kuerzel: e.target.value.toUpperCase() }))}
              />
              {!kuerzelValid ? <p className="mt-1.5 text-xs font-medium text-danger">{T.kuerzelInvalid}</p> : null}
            </Field>
          </div>

          <Segmented<ReportAudience>
            name="db-audience"
            legend={R.audience}
            value={form.audience}
            onChange={(v) => setForm((s) => ({ ...s, audience: v }))}
            options={(["team", "eltern"] as const).map((a) => ({ value: a, label: R.audiences[a] }))}
          />

          <fieldset>
            <legend className="mb-1 block text-sm font-bold text-ink">{R.domains}</legend>
            <p className="mb-2 text-xs text-muted">{R.domainsHint(MAX_REPORT_DOMAINS)}</p>
            <div className="flex flex-wrap gap-2">
              {lib.taxonomy.domains.map((d) => {
                const active = form.entries.some((e) => e.domain === d.id);
                return (
                  <ChipButton
                    key={d.id}
                    active={active}
                    disabled={!active && form.entries.length >= MAX_REPORT_DOMAINS}
                    className="disabled:cursor-not-allowed disabled:opacity-55"
                    onClick={() => toggleDomain(d.id)}
                  >
                    {d.label}
                  </ChipButton>
                );
              })}
            </div>
          </fieldset>

          {form.entries.length ? (
            <ul className="space-y-4">
              {form.entries.map((entry) => {
                const name = domainLabel(entry.domain);
                return (
                  <li key={entry.domain} className="rounded-[14px] bg-fill p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="text-base font-extrabold text-ink">{name}</h3>
                      <button
                        type="button"
                        aria-label={R.removeDomain(name)}
                        onClick={() => toggleDomain(entry.domain)}
                        className="grid size-11 shrink-0 place-items-center rounded-full text-subtle hover:bg-surface hover:text-ink"
                      >
                        <X aria-hidden className="size-5" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <Segmented<ReportLevel>
                        name={`lvl-${entry.domain}`}
                        legend={R.level}
                        value={entry.level}
                        onChange={(v) => setEntry(entry.domain, { level: v })}
                        options={LEVELS.map((l) => ({ value: l, label: R.levels[l] }))}
                      />
                      <Segmented<ReportEvolution | "none">
                        name={`evo-${entry.domain}`}
                        legend={R.evolution}
                        value={entry.evolution ?? "none"}
                        onChange={(v) => setEntry(entry.domain, { evolution: v === "none" ? null : v })}
                        options={EVOLUTIONS.map((ev) => ({ value: ev, label: R.evolutions[ev] }))}
                      />
                      <Field label={R.note} htmlFor={`note-${entry.domain}`} optional={t.common.optional}>
                        <Input
                          id={`note-${entry.domain}`}
                          value={entry.note}
                          maxLength={200}
                          autoComplete="off"
                          placeholder={R.notePlaceholder}
                          onChange={(e) => setEntry(entry.domain, { note: e.target.value })}
                        />
                      </Field>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-sm text-muted">{R.emptyDomains}</p>
          )}
          <p className="text-xs text-muted">{t.app.privacyHint}</p>

          <div className="flex flex-wrap gap-2 border-t border-line pt-5">
            <Button size="lg" disabled={!form.entries.length || !kuerzelValid} onClick={() => compose(form.seed)}>
              <FileText aria-hidden className="size-5" />
              {R.submit}
            </Button>
            {text !== null ? (
              <Button variant="secondary" disabled={!form.entries.length || !kuerzelValid} onClick={() => compose(form.seed + 1)}>
                <RefreshCw aria-hidden className="size-4" />
                {R.variant}
              </Button>
            ) : null}
          </div>
        </CardBody>
      </Card>

      {text !== null && !done ? <AssistantThinking className="no-print" /> : null}

      {text !== null && done ? (
        <div className="space-y-4">
          <Card className="no-print">
            <CardBody className="space-y-3">
              <Field label={R.textLabel} htmlFor="db-text" hint={R.textHint}>
                <Textarea
                  id="db-text"
                  value={text}
                  maxLength={12000}
                  className="min-h-72 text-[0.95rem]"
                  onChange={(e) => setText(e.target.value)}
                />
              </Field>
              {piiItems ? <Alert tone="warning">{R.piiOnSave(piiItems)}</Alert> : null}
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => void copy()}>
                  {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                  {copied ? t.common.copied : T.copyText}
                </Button>
                <PrintButton />
                {canSave ? (
                  <SaveButton
                    label={R.save}
                    getPayload={() => ({
                      kind: "bericht",
                      title,
                      input: { ...form, kuerzel: kuerzelValid ? kuerzel : "" },
                      output: { text, title, audience: form.audience },
                    })}
                  />
                ) : null}
              </div>
            </CardBody>
          </Card>
          <ReportDocument title={title} meta={today} text={text} />
        </div>
      ) : null}
    </div>
  );
}
