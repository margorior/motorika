import { NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai/client";
import { guardAIRequest } from "@/lib/ai/guard";
import { routeInputSchema } from "@/lib/ai/inputs";
import { routerPrompt, SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { heuristicRoute, routeToHref } from "@/lib/ai/router";
import { routerOutputSchema } from "@/lib/ai/schemas";
import { t } from "@/lib/i18n";
import { sanitizeInput } from "@/lib/privacy/pii";
import { piiWarning } from "@/lib/privacy/messages";

export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = routeInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "invalid_input", message: t.common.unknownError }, { status: 400 });
  }

  const { value, findings } = sanitizeInput(parsed.data);
  const guard = await guardAIRequest("router", { count: false });

  // Ohne KI (oder bei Fehlern) entscheidet die Stichwort-Heuristik.
  let route = heuristicRoute(value.query);
  let usedAI = false;
  if (guard.ok) {
    const res = await generateStructured({
      schema: routerOutputSchema,
      system: SYSTEM_PROMPT,
      prompt: routerPrompt(value.query),
      maxTokens: 4000,
      effort: "low",
    });
    if (res.ok) {
      route = res.data;
      usedAI = true;
    }
  } else if (guard.response.status === 401) {
    return guard.response;
  }

  return NextResponse.json({
    ok: true,
    tool: route.tool,
    toolLabel: t.app.tools[route.tool],
    href: routeToHref(route, value.query),
    query: value.query,
    usedAI,
    warning: piiWarning(findings),
  });
}
