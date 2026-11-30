"use client";

import { useState, useTransition } from "react";
import { Check, Save } from "lucide-react";
import { saveGeneration } from "@/lib/data/account";

import { useT } from "@/lib/i18n/client";
import { Button } from "@/components/ui/button";

/** Speichert den aktuellen Stand (Arbeitsblatt/Material) im Verlauf (RLS). */
export function SaveButton({
  label,
  getPayload,
  disabled,
}: {
  label: string;
  getPayload: () => { kind: string; title: string; input: Record<string, unknown>; output: Record<string, unknown> };
  disabled?: boolean;
}) {
  const t = useT();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        variant="secondary"
        disabled={disabled || pending}
        onClick={() =>
          startTransition(async () => {
            const res = await saveGeneration(getPayload(), t);
            setResult(res.ok ? { ok: true, message: t.common.savedToHistory } : { ok: false, message: res.error });
          })
        }
      >
        {result?.ok ? <Check aria-hidden className="size-4" /> : <Save aria-hidden className="size-4" />}
        {pending ? t.common.loading : label}
      </Button>
      {result ? (
        <p role="status" className={result.ok ? "text-xs text-primary" : "text-xs text-danger"}>
          {result.message}
        </p>
      ) : null}
    </div>
  );
}
