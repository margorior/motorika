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
        className="rounded-[20px] border border-line bg-surface p-3 shadow-[0_8px_30px_rgb(20_32_30/0.05)] focus-within:border-primary"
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
          className="w-full resize-none bg-transparent px-2 py-1.5 text-base leading-relaxed placeholder:text-[#7c8784] focus:outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-xs text-muted">{t.app.privacyHint}</p>
          <Button type="submit" disabled={routing || frei.state.status === "loading" || query.trim().length < 3}>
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
        <p className="mb-2 text-sm font-semibold text-muted">{D.examplesTitle}</p>
        <ul className="flex flex-col gap-2">
          {D.examples.map((ex) => (
            <li key={ex}>
              <button
                type="button"
                onClick={() => {
                  setQuery(ex);
                  void submit(ex);
                }}
                disabled={routing}
                className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-left text-sm transition-colors hover:border-primary disabled:opacity-60"
              >
                <span>{ex}</span>
                <ArrowRight aria-hidden className="size-4 shrink-0 text-muted group-hover:text-primary" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div aria-live="polite" className="space-y-3">
        {routeInfo ? <p className="text-sm font-medium text-primary">{routeInfo}</p> : null}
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
