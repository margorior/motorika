import "server-only";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getAppContext } from "@/lib/auth";
import { hasProAccess } from "@/lib/billing";
import { aiDailyLimit, isAIConfigured } from "@/lib/env";
import { t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export type GuardResult =
  | { ok: true; mode: "user"; userId: string; supabase: SupabaseClient }
  | { ok: true; mode: "demo" }
  | { ok: false; response: NextResponse };

function fail(status: number, error: string, message: string) {
  return { ok: false as const, response: NextResponse.json({ ok: false, error, message }, { status }) };
}

function startOfTodayUtc(): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

// Demo-Modus (ohne Supabase): einfacher Zähler im Speicher des Servers.
const demoUsage = new Map<string, number>();

/**
 * Prüft vor jeder KI-Anfrage: Anmeldung, Abo-Zugang, KI-Konfiguration und
 * Tageslimit. `count: true` zählt die Anfrage (ai_usage, ohne Inhalte).
 */
export async function guardAIRequest(kind: string, opts: { count: boolean }): Promise<GuardResult> {
  const ctx = await getAppContext();
  if (ctx.mode === "unconfigured") return fail(503, "not_configured", t.app.notConfiguredTitle);
  if (ctx.mode === "anonymous") return fail(401, "unauthorized", t.app.unauthorized);
  if (!isAIConfigured()) return fail(503, "ai_not_configured", t.app.aiNotConfigured);

  const limit = aiDailyLimit();

  if (ctx.mode === "demo") {
    const key = startOfTodayUtc();
    const used = demoUsage.get(key) ?? 0;
    if (used >= limit) return fail(429, "rate_limited", t.app.rateLimited(limit));
    if (opts.count) {
      demoUsage.clear();
      demoUsage.set(key, used + 1);
    }
    return { ok: true, mode: "demo" };
  }

  if (!hasProAccess(ctx.profile)) return fail(403, "pro_required", t.app.proGateTitle);

  const supabase = await createClient();
  const { count, error } = await supabase
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", ctx.userId)
    .gte("created_at", startOfTodayUtc());
  if (error) return fail(500, "usage_check_failed", t.common.unknownError);
  if ((count ?? 0) >= limit) return fail(429, "rate_limited", t.app.rateLimited(limit));

  if (opts.count) {
    const { error: insertError } = await supabase
      .from("ai_usage")
      .insert({ user_id: ctx.userId, kind: kind.slice(0, 30) });
    if (insertError) return fail(500, "usage_check_failed", t.common.unknownError);
  }

  return { ok: true, mode: "user", userId: ctx.userId, supabase };
}

export function aiErrorResponse(error: string) {
  switch (error) {
    case "not_configured":
      return fail(503, "ai_not_configured", t.app.aiNotConfigured).response;
    case "refusal":
      return fail(422, "refusal", t.app.aiRefusal).response;
    case "busy":
      return fail(503, "busy", t.app.aiError).response;
    default:
      return fail(502, error, t.app.aiError).response;
  }
}
