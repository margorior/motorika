import type { Dictionary } from "@/lib/i18n";
import type { PiiFinding } from "./pii";

/** Hinweis an die Fachkraft, wenn vor dem Speichern Daten entfernt wurden. */
export function piiWarning(t: Dictionary, findings: PiiFinding[] | undefined | null): string | null {
  if (!findings || findings.length === 0) return null;
  const items = findings.map((f) => `${f.count}× ${t.app.piiTypes[f.type]}`).join(", ");
  return t.app.piiRemoved(items);
}
