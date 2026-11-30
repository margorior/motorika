"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";

export type GenerateState<T> = {
  status: "idle" | "loading" | "done" | "error";
  output: T | null;
  title: string;
  warning: string | null;
  error: string | null;
  generationId: string | null;
};

type ApiResponse<T> =
  | { ok: true; output: T; title: string; warning: string | null; generationId: string | null }
  | { ok: false; error: string; message?: string };

/** Ruft /api/ai/generate auf und verwaltet Lade-, Fehler- und Ergebniszustand. */
export function useGenerate<T>(kind: string, initial?: { output: T; title: string; generationId?: string | null }) {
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
      try {
        const res = await fetch("/api/ai/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ kind, input }),
        });
        const data = (await res.json().catch(() => null)) as ApiResponse<T> | null;
        if (!data || !data.ok) {
          const message = data && !data.ok && data.message ? data.message : t.app.aiError;
          setState((s) => ({ ...s, status: "error", error: message }));
          return null;
        }
        setState({
          status: "done",
          output: data.output,
          title: data.title,
          warning: data.warning,
          error: null,
          generationId: data.generationId,
        });
        return data.output;
      } catch {
        setState((s) => ({ ...s, status: "error", error: t.app.aiError }));
        return null;
      }
    },
    [kind],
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
