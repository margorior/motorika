import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { AnthropicBedrockMantle } from "@anthropic-ai/bedrock-sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { aiProvider, isAIConfigured } from "@/lib/env";

// ---------------------------------------------------------------------------
// KI-Anbindung (nur serverseitig).
//   AI_PROVIDER=anthropic → Claude API (@anthropic-ai/sdk)
//   AI_PROVIDER=bedrock   → Claude über AWS Bedrock (Mantle-Endpunkt) in
//                           AWS_REGION, Standard eu-central-1 (Frankfurt)
// Prompts und Antworten werden NIE protokolliert.
// ---------------------------------------------------------------------------

type Effort = "low" | "medium" | "high";

export function aiModel(): string {
  const override = process.env.AI_MODEL?.trim();
  if (override) return override;
  return aiProvider() === "bedrock" ? "anthropic.claude-sonnet-5-5" : "claude-sonnet-5-5";
}

function defaultEffort(): Effort {
  const e = process.env.AI_EFFORT?.trim().toLowerCase();
  return e === "low" || e === "high" ? e : "medium";
}

let anthropicClient: Anthropic | null = null;
let bedrockClient: AnthropicBedrockMantle | null = null;

function getAnthropic(): Anthropic {
  anthropicClient ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 2 });
  return anthropicClient;
}

function getBedrock(): AnthropicBedrockMantle {
  bedrockClient ??= new AnthropicBedrockMantle({
    awsRegion: process.env.AWS_REGION || "eu-central-1",
    maxRetries: 2,
  });
  return bedrockClient;
}

/** Modelle, für die der serverseitige Refusal-Fallback ("default") verfügbar ist. */
function supportsServerFallback(model: string): boolean {
  return /^claude-(sonnet-5-5|opus-5-5|opus-5|fable-5)/.test(model);
}

export type AIErrorCode = "not_configured" | "refusal" | "invalid_output" | "busy" | "api";

export type AIResult<T> = { ok: true; data: T } | { ok: false; error: AIErrorCode };

export async function generateStructured<S extends z.ZodType>(opts: {
  schema: S;
  system: string;
  prompt: string;
  maxTokens?: number;
  effort?: Effort;
}): Promise<AIResult<z.infer<S>>> {
  if (!isAIConfigured()) return { ok: false, error: "not_configured" };

  const model = aiModel();
  const maxTokens = opts.maxTokens ?? 16000;
  const effort = opts.effort ?? defaultEffort();
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: opts.prompt }];

  try {
    let stopReason: string | null;
    let parsed: unknown;

    if (aiProvider() === "bedrock") {
      const res = await getBedrock().messages.parse({
        model,
        max_tokens: maxTokens,
        system: opts.system,
        messages,
        output_config: { effort, format: zodOutputFormat(opts.schema) },
      });
      stopReason = res.stop_reason;
      parsed = res.parsed_output;
    } else {
      const useFallback = supportsServerFallback(model);
      const res = await getAnthropic().beta.messages.parse({
        model,
        max_tokens: maxTokens,
        system: opts.system,
        messages,
        output_config: { effort, format: betaZodOutputFormat(opts.schema) },
        ...(useFallback
          ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const }
          : {}),
      });
      stopReason = res.stop_reason;
      parsed = res.parsed_output;
    }

    if (stopReason === "refusal") return { ok: false, error: "refusal" };
    if (stopReason === "max_tokens") return { ok: false, error: "invalid_output" };

    const check = opts.schema.safeParse(parsed);
    if (!check.success) return { ok: false, error: "invalid_output" };
    return { ok: true, data: check.data };
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) {
      return { ok: false, error: "busy" };
    }
    if (error instanceof Anthropic.APIError) {
      // Nur Status und Typ loggen – niemals Inhalte.
      console.error(`[ai] API-Fehler ${error.status ?? "?"} (${error.name})`);
      return { ok: false, error: "api" };
    }
    console.error("[ai] Antwort konnte nicht verarbeitet werden");
    return { ok: false, error: "invalid_output" };
  }
}
