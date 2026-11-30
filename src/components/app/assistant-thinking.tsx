"use client";

import { useEffect, useState } from "react";
import { Check, Sparkle } from "lucide-react";
import { cn } from "@/lib/cn";
import { useModule } from "@/lib/i18n/module";
import { assistantText } from "@/lib/i18n/modules/assistant";

/** Dauer der Animation in ms (< 1 s). */
export const THINKING_MS = 850;

/**
 * Kurze Animation „Der Assistent denkt nach“: verstehen → auswählen →
 * zusammenstellen. Rein visuell – das Ergebnis steht sofort fest.
 */
export function AssistantThinking({ className }: { className?: string }) {
  const T = useModule(assistantText);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const per = Math.floor(THINKING_MS / 3);
    const timers = [1, 2].map((s) => window.setTimeout(() => setStep(s), per * s));
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, []);
  return (
    <div role="status" aria-live="polite" className={cn("rounded-[18px] bg-surface p-5 shadow-soft", className)}>
      <p className="flex items-center gap-2 text-sm font-bold text-ink">
        <Sparkle aria-hidden className="size-4 animate-pulse text-coral motion-reduce:animate-none" />
        {T.thinking}
      </p>
      <ol className="mt-3 grid gap-2 sm:grid-cols-3">
        {T.steps.map((label, i) => (
          <li
            key={label}
            className={cn(
              "flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors duration-200",
              i < step ? "bg-primary-soft text-primary" : i === step ? "bg-fill text-ink" : "bg-fill text-muted",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                i < step ? "bg-coral text-ink" : "bg-surface text-subtle",
              )}
            >
              {i < step ? <Check className="size-3" /> : i + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}

/**
 * Hilfs-Hook: zeigt die Animation kurz an und liefert danach `true`.
 * `key` wechselt bei jeder neuen Berechnung.
 */
export function useThinking(key: string | number | null): boolean {
  const [doneKey, setDoneKey] = useState<string | number | null>(null);
  useEffect(() => {
    if (key === null) return;
    const id = window.setTimeout(() => setDoneKey(key), THINKING_MS);
    return () => window.clearTimeout(id);
  }, [key]);
  return key === null || doneKey === key;
}
