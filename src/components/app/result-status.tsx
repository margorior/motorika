import { CircleCheck, Info, LoaderCircle } from "lucide-react";

import { useT } from "@/lib/i18n/client";
import { Alert } from "@/components/ui/alert";

/** Lade-, Fehler-, PII- und Speicher-Hinweise unter einem Formular. */
export function ResultStatus({
  status,
  error,
  warning,
  saved,
}: {
  status: "idle" | "loading" | "done" | "error";
  error: string | null;
  warning: string | null;
  saved?: boolean;
}) {
  const t = useT();
  return (
    <div className="space-y-3 no-print" aria-live="polite">
      {status === "loading" ? (
        <div className="flex items-center gap-3 rounded-[var(--radius-field)] border border-line bg-surface px-4 py-3 text-sm">
          <LoaderCircle aria-hidden className="size-5 animate-spin text-primary" />
          {t.common.generating}
        </div>
      ) : null}
      {status === "error" && error ? (
        <Alert tone="error" role="alert">
          {error}
        </Alert>
      ) : null}
      {warning ? <Alert tone="privacy">{warning}</Alert> : null}
      {status === "done" && saved ? (
        <p className="flex items-center gap-2 text-sm text-primary">
          <CircleCheck aria-hidden className="size-4" />
          {t.common.savedToHistory}
        </p>
      ) : null}
    </div>
  );
}

export function AIDisclaimer() {
  const t = useT();
  return (
    <p className="flex items-start gap-2 text-xs text-muted">
      <Info aria-hidden className="mt-0.5 size-3.5 shrink-0" />
      {t.app.resultDisclaimer}
    </p>
  );
}
