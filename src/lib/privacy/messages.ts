import { t } from "@/lib/i18n";
import type { PiiFinding } from "./pii";

/** Verständlicher Hinweis, welche Daten vor der KI-Anfrage entfernt wurden. */
export function piiWarning(findings: PiiFinding[]): string | null {
  if (findings.length === 0) return null;
  const items = findings.map((f) => `${f.count}× ${t.app.piiTypes[f.type]}`).join(", ");
  return t.app.piiRemoved(items);
}
