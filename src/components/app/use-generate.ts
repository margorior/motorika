"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { invokeAI, piiWarning } from "@/lib/ai/invoke";
import { useLang, useT } from "@/lib/i18n/client";
import type { PiiFinding } from "@/lib/privacy/pii";

export type GenerateState<T> = {
  status: "idle" | "loading" | "done" | "error";
  output: T | null;
  title: string;
  warning: string | null;
  error: string | null;
  generationId: string | null;
};

type GenerateResponse<T> = {
  ok: true;
  output: T;
  title: string;
  generationId: string | null;
  findings: PiiFinding[];
};

/** Ruft die Edge Function „ai“ (Aktion generate) auf und verwaltet den Zustand. */
export function useGenerate<T>(
  kind: string,
  initial?: { output: T; title: string; generationId?: string | null },
) {
  const lang = useLang();
  const dict = useT();
  const [state, setState] = useState<GenerateState<T>>({
    status: initial ? "done" : "idle",
    output: initial?.output ?? null,
    title: initial?.title ?? "",
    warning: null,
    error: null,
    generationId: initial?.generationId ?? null,
  });

  const run = useCallback(
    async (input: unknown) => {
      setState((s) => ({ ...s, status: "loading", error: null, warning: null }));
      const res = await invokeAI<GenerateResponse<T>>({ action: "generate", kind, input }, lang);
      if (!res.ok) {
        setState((s) => ({ ...s, status: "error", error: res.message }));
        return null;
      }
      setState({
        status: "done",
        output: res.output,
        title: res.title,
        warning: piiWarning(dict, res.findings),
        error: null,
        generationId: res.generationId,
      });
      return res.output;
    },
    [kind, lang, dict],
  );

  return { state, run, setState };
}

/**
 * Startet eine Aktion genau einmal nach dem ersten Rendern (z. B. ?auto=1 aus
 * dem Dashboard). Der Aufruf erfolgt asynchron, nicht während des Renderns.
 */
export function useAutoStart(enabled: boolean, action: () => void) {
  const done = useRef(false);
  const actionRef = useRef(action);
  useEffect(() => {
    actionRef.current = action;
  });
  useEffect(() => {
    if (!enabled || done.current) return;
    const id = window.setTimeout(() => {
      if (done.current) return;
      done.current = true;
      actionRef.current();
    }, 0);
    return () => window.clearTimeout(id);
  }, [enabled]);
}
