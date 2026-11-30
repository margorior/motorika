import { FunctionRegion, FunctionsHttpError } from "@supabase/supabase-js";
import { AI_ENABLED, IS_DEMO } from "@/lib/config";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";
import type { PiiFinding } from "@/lib/privacy/pii";
import { getSupabase } from "@/lib/supabase/client";

// Aufruf der Supabase Edge Function „ai“ – immer in Frankfurt (eu-central-1).

export type AIErrorResult = { ok: false; error: string; message: string };

/** Fehlercodes der Edge Function → verständliche Meldung. */
export function aiErrorMessage(t: Dictionary, code: string, extra?: { limit?: number }): string {
  switch (code) {
    case "unauthorized":
      return t.app.unauthorized;
    case "rate_limited":
      return t.app.rateLimited(extra?.limit ?? 0);
    case "pro_required":
      return t.app.proGateTitle;
    case "ai_not_configured":
      return t.app.aiNotConfigured;
    case "refusal":
      return t.app.aiRefusal;
    case "invalid_kuerzel":
      return t.app.dokumentation.kuerzelInvalid;
    case "demo":
      return t.app.aiDisabledDemo;
    default:
      return t.app.aiError;
  }
}

/** Hinweis, welche Daten vor der KI-Anfrage entfernt wurden. */
export function piiWarning(t: Dictionary, findings: PiiFinding[] | undefined | null): string | null {
  if (!findings || findings.length === 0) return null;
  const items = findings.map((f) => `${f.count}× ${t.app.piiTypes[f.type]}`).join(", ");
  return t.app.piiRemoved(items);
}

export async function invokeAI<T extends { ok: true }>(
  body: Record<string, unknown>,
  lang: Locale,
): Promise<T | AIErrorResult> {
  const t = getDictionary(lang);
  const supabase = getSupabase();
  if (IS_DEMO || !AI_ENABLED || !supabase) {
    return { ok: false, error: "demo", message: aiErrorMessage(t, "demo") };
  }
  try {
    const { data, error } = await supabase.functions.invoke("ai", {
      // Sprache der Oberfläche → Antwortsprache der KI
      body: { ...body, locale: lang },
      region: FunctionRegion.EuCentral1,
    });
    if (error) {
      let code = "api";
      let limit: number | undefined;
      if (error instanceof FunctionsHttpError) {
        const payload = (await (error.context as Response).json().catch(() => null)) as {
          error?: string;
          limit?: number;
        } | null;
        code = payload?.error ?? code;
        limit = payload?.limit;
      }
      return { ok: false, error: code, message: aiErrorMessage(t, code, { limit }) };
    }
    if (!data || (data as { ok?: boolean }).ok !== true) {
      return { ok: false, error: "api", message: t.app.aiError };
    }
    return data as T;
  } catch {
    return { ok: false, error: "network", message: t.app.aiError };
  }
}

/** Hinweis, wenn KI-Werkzeuge nicht verfügbar sind (Demo bzw. nicht eingerichtet). */
export function aiUnavailableMessage(t: Dictionary): string {
  return IS_DEMO ? t.app.aiDisabledDemo : t.app.aiNotConfigured;
}
