"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import type { FreiOutput, RouterTool } from "@/lib/ai/schemas";
import { aiUnavailableMessage, invokeAI, piiWarning } from "@/lib/ai/invoke";
import { heuristicRoute, routeToHref } from "@/lib/ai/router";
import type { PiiFinding } from "@/lib/privacy/pii";
import { sanitizeInput } from "@/lib/privacy/pii";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FreiView } from "@/components/results/frei-view";
import { PrintButton } from "./print-button";
import { AIDisclaimer, ResultStatus } from "./result-status";
import { useGenerate } from "./use-generate";

type RouteResponse = {
  ok: true;
  tool: RouterTool;
  href: string | null;
  query: string;
  findings: PiiFinding[];
};

/** Ohne KI (Demo): Zuordnung per Stichwort-Heuristik direkt im Browser. */
function localRoute(text: string): RouteResponse {
  const { value, findings } = sanitizeInput({ query: text });
  const route = heuristicRoute(value.query);
  return { ok: true, tool: route.tool, href: routeToHref(route, value.query), query: value.query, findings };
}

export function DashboardPrompt({ aiEnabled }: { aiEnabled: boolean }) {
  const t = useT();
  const lang = useLang();
  const D = t.app.dashboard;
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [routing, setRouting] = useState(false);
  const [routeInfo, setRouteInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const frei = useGenerate<FreiOutput>("frei");

  async function submit(q: string) {
    const text = q.trim();
    if (text.length < 3 || routing) return;
    setRouting(true);
    setError(null);
    setWarning(null);
    setRouteInfo(null);
    try {
      let data: RouteResponse;
      if (aiEnabled) {
        const res = await invokeAI<RouteResponse>({ action: "route", query: text }, lang);
        // Bei Fehlern der Edge Function trotzdem weiterleiten (Heuristik).
        data = res.ok ? res : localRoute(text);
      } else {
        data = localRoute(text);
      }
      setWarning(piiWarning(t, data.findings));
      setRouteInfo(D.routedTo(t.app.tools[data.tool]));
      if (data.href) {
        router.push(lp(lang, data.href));
        return;
      }
      if (aiEnabled) await frei.run({ query: data.query });
    } catch {
      setError(t.common.unknownError);
    } finally {
      setRouting(false);
    }
  }

  return (
    <div className="space-y-4">
      <form
        className="rounded-[20px] bg-surface p-3 shadow-raised focus-within:ring-4 focus-within:ring-coral/20 sm:p-4"
        onSubmit={(e) => {
          e.preventDefault();
          void submit(query);
        }}
      >
        <label htmlFor="dashboard-query" className="sr-only">
          {D.inputLabel}
        </label>
        <textarea
          id="dashboard-query"
          value={query}
          maxLength={1200}
          rows={3}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              void submit(query);
            }
          }}
          placeholder={D.inputPlaceholder}
          className="w-full resize-none bg-transparent px-2 py-1.5 text-base font-medium leading-relaxed placeholder:font-normal placeholder:text-muted focus:outline-none"
        />
        <div className="flex flex-col gap-3 px-1 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-muted">{t.app.privacyHint}</p>
          <Button
            type="submit"
            size="lg"
            className="w-full shrink-0 sm:w-auto"
            disabled={routing || frei.state.status === "loading" || query.trim().length < 3}
          >
            {routing ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <Sparkles aria-hidden className="size-4" />
            )}
            {routing ? D.routing : D.submit}
          </Button>
        </div>
      </form>

      <div>
        <p className="mb-2.5 text-xs font-bold uppercase tracking-[0.06em] text-muted">{D.examplesTitle}</p>
        <ul className="flex flex-col gap-2.5">
          {D.examples.map((ex) => (
            <li key={ex}>
              <button
                type="button"
                onClick={() => {
                  setQuery(ex);
                  void submit(ex);
                }}
                disabled={routing}
                className="group flex min-h-14 w-full items-center justify-between gap-3 rounded-[14px] bg-surface px-4 py-3 text-left text-[0.95rem] font-semibold shadow-soft transition-shadow hover:shadow-raised disabled:opacity-60"
              >
                <span>{ex}</span>
                <ArrowRight aria-hidden className="size-5 shrink-0 text-coral transition-transform group-hover:translate-x-0.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div aria-live="polite" className="space-y-3">
        {routeInfo ? <p className="text-sm font-bold text-primary">{routeInfo}</p> : null}
        {error ? (
          <Alert tone="error" role="alert">
            {error}
          </Alert>
        ) : null}
        {warning ? <Alert tone="privacy">{warning}</Alert> : null}
        {!aiEnabled ? <Alert tone="info">{aiUnavailableMessage(t)}</Alert> : null}
      </div>

      <ResultStatus
        status={frei.state.status}
        error={frei.state.error}
        warning={frei.state.warning}
        saved={Boolean(frei.state.generationId)}
      />
      {frei.state.output ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 no-print">
            <AIDisclaimer />
            <PrintButton />
          </div>
          <FreiView data={frei.state.output} />
        </div>
      ) : null}
    </div>
  );
}
