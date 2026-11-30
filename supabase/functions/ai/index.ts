// ===========================================================================
// Supabase Edge Function „ai“ – alle KI-Anfragen von Motorika.
//
// Aufruf aus dem Browser: supabase.functions.invoke("ai", { region: eu-central-1 })
// → läuft in Frankfurt. Aktionen:
//   { action: "route",    query, locale }            freie Anfrage → Werkzeug
//   { action: "generate", kind, input, locale }      Inhalte erzeugen
//
// Sicherheit / DSGVO:
//   * JWT der angemeldeten Person wird geprüft (supabase.auth.getUser).
//   * Alle Datenbankzugriffe laufen MIT diesem JWT → RLS gilt (ai_usage,
//     generations, profiles). Kein service_role-Key.
//   * PII-Filter vor jedem KI-Aufruf; gespeichert wird nur die maskierte Eingabe.
//   * Prompts und Antworten werden NIE protokolliert.
//   * CORS nur für https://margorior.github.io, localhost und ALLOWED_ORIGINS.
//
// Secrets (supabase secrets set …): AI_PROVIDER, ANTHROPIC_API_KEY bzw.
// AWS_REGION / AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY (/ AWS_SESSION_TOKEN
// oder AWS_BEARER_TOKEN_BEDROCK), optional AI_MODEL, AI_EFFORT, AI_DAILY_LIMIT,
// PRO_GATE_ENABLED, ALLOWED_ORIGINS. SUPABASE_URL / SUPABASE_ANON_KEY stellt
// Supabase automatisch bereit.
//
// Die Module in ../_shared werden aus src/ generiert (node scripts/sync-edge-shared.mjs).
// ===========================================================================

import Anthropic from "npm:@anthropic-ai/sdk@1.14.0";
import { betaZodOutputFormat } from "npm:@anthropic-ai/sdk@1.14.0/helpers/beta/zod";
import { zodOutputFormat } from "npm:@anthropic-ai/sdk@1.14.0/helpers/zod";
import { AnthropicBedrockMantle } from "npm:@anthropic-ai/bedrock-sdk@1.1.3";
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2.119.2";
import type { z } from "npm:zod@4.6.7";

import { generateRequestSchema, routeInputSchema, type GenerateRequest } from "../_shared/inputs.ts";
import { materialSchemas } from "../_shared/material-types.ts";
import { isValidKuerzel, sanitizeInput, type PiiFinding } from "../_shared/pii.ts";
import {
  answerLanguageInstruction,
  arbeitsblattPrompt,
  berichtPrompt,
  diagnosePrompt,
  foerderzielPrompt,
  freiPrompt,
  isAILocale,
  materialPrompt,
  routerPrompt,
  stundePrompt,
  systemPrompt,
  type AILocale,
} from "../_shared/prompts.ts";
import { heuristicRoute, routeToHref } from "../_shared/router.ts";
import {
  berichtOutputSchema,
  diagnoseOutputSchema,
  foerderzielOutputSchema,
  freiOutputSchema,
  routerOutputSchema,
  stundeOutputSchema,
  worksheetTextSchema,
} from "../_shared/schemas.ts";
import { WORKSHEET_TYPE_GOALS } from "../_shared/worksheet-defaults.ts";

// ---------------------------------------------------------------------------
// Konfiguration
// ---------------------------------------------------------------------------

const env = (name: string) => (Deno.env.get(name) ?? "").trim();

const SUPABASE_URL = env("SUPABASE_URL");
// Legacy-„anon“-Key oder – bei neuen API-Keys – der Standard-Publishable-Key.
const SUPABASE_ANON_KEY =
  env("SUPABASE_ANON_KEY") ||
  (() => {
    try {
      const keys = JSON.parse(env("SUPABASE_PUBLISHABLE_KEYS") || "{}") as Record<string, string>;
      return keys.default ?? Object.values(keys)[0] ?? "";
    } catch {
      return "";
    }
  })();
const PROVIDER = env("AI_PROVIDER").toLowerCase() === "bedrock" ? "bedrock" : "anthropic";
const MODEL =
  env("AI_MODEL") || (PROVIDER === "bedrock" ? "anthropic.claude-sonnet-5-5" : "claude-sonnet-5-5");
const EFFORT: "low" | "medium" | "high" = (["low", "medium", "high"] as const).includes(
  env("AI_EFFORT") as "low",
)
  ? (env("AI_EFFORT") as "low" | "medium" | "high")
  : "medium";
const DAILY_LIMIT = Number.parseInt(env("AI_DAILY_LIMIT"), 10) > 0 ? Number.parseInt(env("AI_DAILY_LIMIT"), 10) : 40;
const PRO_GATE = ["1", "true", "yes", "on"].includes(env("PRO_GATE_ENABLED").toLowerCase());

const DEFAULT_ORIGINS = ["https://margorior.github.io"];
const EXTRA_ORIGINS = env("ALLOWED_ORIGINS")
  .split(",")
  .map((s) => s.trim().replace(/\/+$/, ""))
  .filter(Boolean);

function isAIConfigured(): boolean {
  if (PROVIDER === "bedrock") {
    return Boolean(env("AWS_BEARER_TOKEN_BEDROCK") || (env("AWS_ACCESS_KEY_ID") && env("AWS_SECRET_ACCESS_KEY")));
  }
  return Boolean(env("ANTHROPIC_API_KEY"));
}

// ---------------------------------------------------------------------------
// HTTP-Hilfen (CORS, JSON)
// ---------------------------------------------------------------------------

function allowedOrigin(origin: string | null): string | null {
  if (!origin) return null;
  if (DEFAULT_ORIGINS.includes(origin) || EXTRA_ORIGINS.includes(origin)) return origin;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(origin)) return origin;
  return null;
}

function corsHeaders(origin: string | null): Record<string, string> {
  if (!origin) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-region",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(status: number, body: unknown, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    public extra: Record<string, unknown> = {},
  ) {
    super(code);
  }
}

// ---------------------------------------------------------------------------
// KI-Aufruf (Claude über Anthropic API oder AWS Bedrock in der EU)
// ---------------------------------------------------------------------------

let anthropicClient: Anthropic | null = null;
let bedrockClient: AnthropicBedrockMantle | null = null;

function getAnthropic(): Anthropic {
  anthropicClient ??= new Anthropic({ apiKey: env("ANTHROPIC_API_KEY"), maxRetries: 2, timeout: 140_000 });
  return anthropicClient;
}

function getBedrock(): AnthropicBedrockMantle {
  bedrockClient ??= new AnthropicBedrockMantle({
    awsRegion: env("AWS_REGION") || "eu-central-1",
    apiKey: env("AWS_BEARER_TOKEN_BEDROCK") || null,
    awsAccessKey: env("AWS_ACCESS_KEY_ID") || null,
    awsSecretAccessKey: env("AWS_SECRET_ACCESS_KEY") || null,
    awsSessionToken: env("AWS_SESSION_TOKEN") || null,
    maxRetries: 2,
    timeout: 140_000,
  });
  return bedrockClient;
}

/** Serverseitiger Refusal-Fallback ("default") für aktuelle Claude-Modelle (nur Anthropic API). */
function supportsServerFallback(model: string): boolean {
  return /^claude-(sonnet-5-5|opus-5-5|opus-5|fable-5)/.test(model);
}

type AIError = "not_configured" | "refusal" | "invalid_output" | "busy" | "api";

async function generateStructured<S extends z.ZodType>(opts: {
  schema: S;
  system: string;
  prompt: string;
  maxTokens?: number;
  effort?: "low" | "medium" | "high";
}): Promise<{ ok: true; data: z.infer<S> } | { ok: false; error: AIError }> {
  if (!isAIConfigured()) return { ok: false, error: "not_configured" };
  const maxTokens = opts.maxTokens ?? 16000;
  const effort = opts.effort ?? EFFORT;
  const messages = [{ role: "user" as const, content: opts.prompt }];

  try {
    let stopReason: string | null;
    let parsed: unknown;
    if (PROVIDER === "bedrock") {
      const res = await getBedrock().messages.parse({
        model: MODEL,
        max_tokens: maxTokens,
        system: opts.system,
        messages,
        output_config: { effort, format: zodOutputFormat(opts.schema) },
      });
      stopReason = res.stop_reason;
      parsed = res.parsed_output;
    } else {
      const res = await getAnthropic().beta.messages.parse({
        model: MODEL,
        max_tokens: maxTokens,
        system: opts.system,
        messages,
        output_config: { effort, format: betaZodOutputFormat(opts.schema) },
        ...(supportsServerFallback(MODEL)
          ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
          : {}),
      });
      stopReason = res.stop_reason;
      parsed = res.parsed_output;
    }
    if (stopReason === "refusal") return { ok: false, error: "refusal" };
    if (stopReason === "max_tokens") return { ok: false, error: "invalid_output" };
    const check = opts.schema.safeParse(parsed);
    return check.success ? { ok: true, data: check.data } : { ok: false, error: "invalid_output" };
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) {
      return { ok: false, error: "busy" };
    }
    // Nur Status/Typ protokollieren – niemals Inhalte.
    const status = error instanceof Anthropic.APIError ? error.status : undefined;
    console.error(`[ai] Modellaufruf fehlgeschlagen (${status ?? (error as Error)?.name ?? "unbekannt"})`);
    return { ok: false, error: "api" };
  }
}

function aiErrorToHttp(error: AIError): HttpError {
  switch (error) {
    case "not_configured":
      return new HttpError(503, "ai_not_configured");
    case "refusal":
      return new HttpError(422, "refusal");
    case "busy":
      return new HttpError(503, "busy");
    default:
      return new HttpError(502, error);
  }
}

// ---------------------------------------------------------------------------
// Zugriff: Abo-Sperre und Tageslimit (beides mit dem JWT der Person → RLS)
// ---------------------------------------------------------------------------

async function assertPro(supabase: SupabaseClient, userId: string) {
  if (!PRO_GATE) return;
  const { data } = await supabase.from("profiles").select("plan").eq("id", userId).maybeSingle();
  if (data?.plan !== "pro") throw new HttpError(403, "pro_required");
}

function startOfTodayUtc(): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

/** Prüft das Tageslimit; `count` zählt die Anfrage in ai_usage (ohne Inhalte). */
async function checkUsage(supabase: SupabaseClient, userId: string, kind: string, count: boolean) {
  const { count: used, error } = await supabase
    .from("ai_usage")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .gte("created_at", startOfTodayUtc());
  if (error) throw new HttpError(500, "usage_check_failed");
  if ((used ?? 0) >= DAILY_LIMIT) throw new HttpError(429, "rate_limited", { limit: DAILY_LIMIT });
  if (count) {
    const { error: insertError } = await supabase.from("ai_usage").insert({ user_id: userId, kind: kind.slice(0, 30) });
    if (insertError) throw new HttpError(500, "usage_check_failed");
  }
  return { used: (used ?? 0) + (count ? 1 : 0), limit: DAILY_LIMIT };
}

// ---------------------------------------------------------------------------
// Aktionen
// ---------------------------------------------------------------------------

async function actionRoute(supabase: SupabaseClient, userId: string, body: Record<string, unknown>, locale: AILocale) {
  const parsed = routeInputSchema.safeParse({ query: body.query });
  if (!parsed.success) throw new HttpError(400, "invalid_input");
  const { value, findings } = sanitizeInput(parsed.data);

  let route = heuristicRoute(value.query);
  let usedAI = false;
  // Routing zählt nicht zum Limit, wird aber bei erreichtem Limit nicht per KI gemacht.
  const canUseAI = isAIConfigured() && (await checkUsage(supabase, userId, "router", false).then(() => true).catch(() => false));
  if (canUseAI) {
    const res = await generateStructured({
      schema: routerOutputSchema,
      system: systemPrompt(locale),
      prompt: `${routerPrompt(value.query)}

${answerLanguageInstruction(locale)}`,
      maxTokens: 4000,
      effort: "low",
    });
    if (res.ok) {
      route = res.data;
      usedAI = true;
    }
  }
  return { ok: true, tool: route.tool, href: routeToHref(route, value.query), query: value.query, usedAI, findings };
}

type Generated = { title: string; output: Record<string, unknown>; save: boolean };

async function runGeneration(req: GenerateRequest, locale: AILocale): Promise<Generated> {
  const system = systemPrompt(locale);
  // Antwortsprache ausdrücklich an jeden Prompt anhängen (DE/FR je nach Oberfläche)
  const L = (prompt: string) => `${prompt}

${answerLanguageInstruction(locale)}`;
  const fail = (e: AIError): never => {
    throw aiErrorToHttp(e);
  };
  switch (req.kind) {
    case "stunde": {
      const r = await generateStructured({ schema: stundeOutputSchema, system, prompt: L(stundePrompt(req.input)) });
      return r.ok ? { title: r.data.titel, output: r.data, save: true } : fail(r.error);
    }
    case "foerderziel": {
      const r = await generateStructured({ schema: foerderzielOutputSchema, system, prompt: L(foerderzielPrompt(req.input)) });
      return r.ok ? { title: r.data.ziel, output: r.data, save: true } : fail(r.error);
    }
    case "diagnose": {
      const r = await generateStructured({ schema: diagnoseOutputSchema, system, prompt: L(diagnosePrompt(req.input)) });
      return r.ok ? { title: r.data.diagnose, output: r.data, save: true } : fail(r.error);
    }
    case "bericht": {
      const r = await generateStructured({ schema: berichtOutputSchema, system, prompt: L(berichtPrompt(req.input)) });
      return r.ok ? { title: `${req.input.kuerzel} – ${r.data.titel}`, output: r.data, save: true } : fail(r.error);
    }
    case "frei": {
      const r = await generateStructured({ schema: freiOutputSchema, system, prompt: L(freiPrompt(req.input)) });
      return r.ok ? { title: r.data.titel, output: r.data, save: true } : fail(r.error);
    }
    case "arbeitsblatt": {
      const r = await generateStructured({
        schema: worksheetTextSchema,
        system,
        prompt: L(arbeitsblattPrompt(req.input, WORKSHEET_TYPE_GOALS[req.input.type])),
        maxTokens: 6000,
      });
      // Arbeitsblätter werden erst über „Speichern“ im Browser abgelegt.
      return r.ok ? { title: r.data.title, output: { text: r.data }, save: false } : fail(r.error);
    }
    case "material": {
      const type = req.input.type;
      const r = await generateStructured({
        schema: materialSchemas[type],
        system,
        prompt: L(materialPrompt(req.input)),
        maxTokens: 10000,
      });
      if (!r.ok) return fail(r.error);
      const content = r.data as { title: string };
      return { title: content.title, output: { doc: { type, content } }, save: false };
    }
  }
}

async function actionGenerate(supabase: SupabaseClient, userId: string, body: Record<string, unknown>, locale: AILocale) {
  const parsed = generateRequestSchema.safeParse({ kind: body.kind, input: body.input });
  if (!parsed.success) throw new HttpError(400, "invalid_input");
  if (parsed.data.kind === "bericht" && !isValidKuerzel(parsed.data.input.kuerzel)) {
    throw new HttpError(400, "invalid_kuerzel");
  }
  if (!isAIConfigured()) throw new HttpError(503, "ai_not_configured");
  await assertPro(supabase, userId);
  const usage = await checkUsage(supabase, userId, parsed.data.kind, true);

  const { value: req, findings } = sanitizeInput(parsed.data) as { value: GenerateRequest; findings: PiiFinding[] };
  const result = await runGeneration(req, locale);

  let generationId: string | null = null;
  if (result.save) {
    const { data, error } = await supabase
      .from("generations")
      .insert({
        user_id: userId,
        kind: req.kind,
        title: result.title.slice(0, 200),
        input: req.input,
        output: result.output,
      })
      .select("id")
      .single();
    if (!error && data) generationId = data.id as string;
  }

  return { ok: true, kind: req.kind, title: result.title, output: result.output, generationId, findings, usage };
}

// ---------------------------------------------------------------------------
// Einstiegspunkt
// ---------------------------------------------------------------------------

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin");
  const allowed = allowedOrigin(origin);
  if (origin && !allowed) return new Response("Forbidden", { status: 403 });
  const cors = corsHeaders(allowed);

  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json(405, { ok: false, error: "method_not_allowed" }, cors);

  try {
    const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    if (!token) throw new HttpError(401, "unauthorized");

    // Client mit dem JWT der Person: alle Abfragen unterliegen der RLS.
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData?.user) throw new HttpError(401, "unauthorized");
    const userId = userData.user.id;

    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    if (!body || typeof body !== "object") throw new HttpError(400, "invalid_input");
    const locale: AILocale = isAILocale(body.locale) ? body.locale : "de";

    if (body.action === "route") return json(200, await actionRoute(supabase, userId, body, locale), cors);
    if (body.action === "generate") return json(200, await actionGenerate(supabase, userId, body, locale), cors);
    throw new HttpError(400, "unknown_action");
  } catch (error) {
    if (error instanceof HttpError) {
      return json(error.status, { ok: false, error: error.code, ...error.extra }, cors);
    }
    console.error("[ai] Unerwarteter Fehler");
    return json(500, { ok: false, error: "internal" }, cors);
  }
});
