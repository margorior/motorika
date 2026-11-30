import { NextResponse } from "next/server";
import { generateStructured } from "@/lib/ai/client";
import { aiErrorResponse, guardAIRequest } from "@/lib/ai/guard";
import { generateRequestSchema, type GenerateRequest } from "@/lib/ai/inputs";
import {
  arbeitsblattPrompt,
  berichtPrompt,
  diagnosePrompt,
  foerderzielPrompt,
  freiPrompt,
  materialPrompt,
  stundePrompt,
  SYSTEM_PROMPT,
} from "@/lib/ai/prompts";
import {
  berichtOutputSchema,
  diagnoseOutputSchema,
  foerderzielOutputSchema,
  freiOutputSchema,
  stundeOutputSchema,
  worksheetTextSchema,
} from "@/lib/ai/schemas";
import { t } from "@/lib/i18n";
import { normalizeMaterial } from "@/lib/material/defaults";
import { materialSchemas, type MaterialDoc } from "@/lib/material/types";
import { piiWarning } from "@/lib/privacy/messages";
import { isValidKuerzel, sanitizeInput } from "@/lib/privacy/pii";
import { WORKSHEET_TYPE_GOALS } from "@/lib/worksheets/defaults";

export const maxDuration = 120;

type Generated = { title: string; output: Record<string, unknown>; save: boolean };

async function run(req: GenerateRequest): Promise<{ ok: true; value: Generated } | { ok: false; error: string }> {
  switch (req.kind) {
    case "stunde": {
      const r = await generateStructured({
        schema: stundeOutputSchema,
        system: SYSTEM_PROMPT,
        prompt: stundePrompt(req.input),
      });
      return r.ok ? { ok: true, value: { title: r.data.titel, output: r.data, save: true } } : r;
    }
    case "foerderziel": {
      const r = await generateStructured({
        schema: foerderzielOutputSchema,
        system: SYSTEM_PROMPT,
        prompt: foerderzielPrompt(req.input),
      });
      return r.ok ? { ok: true, value: { title: r.data.ziel, output: r.data, save: true } } : r;
    }
    case "diagnose": {
      const r = await generateStructured({
        schema: diagnoseOutputSchema,
        system: SYSTEM_PROMPT,
        prompt: diagnosePrompt(req.input),
      });
      return r.ok ? { ok: true, value: { title: r.data.diagnose, output: r.data, save: true } } : r;
    }
    case "bericht": {
      const r = await generateStructured({
        schema: berichtOutputSchema,
        system: SYSTEM_PROMPT,
        prompt: berichtPrompt(req.input),
      });
      return r.ok
        ? {
            ok: true,
            value: { title: `${req.input.kuerzel} – ${r.data.titel}`, output: r.data, save: true },
          }
        : r;
    }
    case "frei": {
      const r = await generateStructured({
        schema: freiOutputSchema,
        system: SYSTEM_PROMPT,
        prompt: freiPrompt(req.input),
      });
      return r.ok ? { ok: true, value: { title: r.data.titel, output: r.data, save: true } } : r;
    }
    case "arbeitsblatt": {
      const label = t.app.arbeitsblatt.types[req.input.type];
      const r = await generateStructured({
        schema: worksheetTextSchema,
        system: SYSTEM_PROMPT,
        prompt: arbeitsblattPrompt(req.input, label, WORKSHEET_TYPE_GOALS[req.input.type]),
        maxTokens: 6000,
      });
      // Arbeitsblätter werden erst über „Speichern“ im Verlauf abgelegt.
      return r.ok ? { ok: true, value: { title: r.data.title, output: { text: r.data }, save: false } } : r;
    }
    case "material": {
      const type = req.input.type;
      const label = t.app.material.types[type];
      const r = await generateStructured({
        schema: materialSchemas[type],
        system: SYSTEM_PROMPT,
        prompt: materialPrompt(req.input, label),
        maxTokens: 10000,
      });
      if (!r.ok) return r;
      const doc = normalizeMaterial({ type, content: r.data } as MaterialDoc);
      return { ok: true, value: { title: doc.content.title, output: { doc }, save: false } };
    }
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = generateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "invalid_input", message: t.common.unknownError },
      { status: 400 },
    );
  }

  if (parsed.data.kind === "bericht" && !isValidKuerzel(parsed.data.input.kuerzel)) {
    return NextResponse.json(
      { ok: false, error: "invalid_kuerzel", message: t.app.dokumentation.kuerzelInvalid },
      { status: 400 },
    );
  }

  const guard = await guardAIRequest(parsed.data.kind, { count: true });
  if (!guard.ok) return guard.response;

  // PII-Filter vor jeder KI-Anfrage. Gespeichert wird nur die maskierte Eingabe.
  const { value: req, findings } = sanitizeInput(parsed.data);
  const result = await run(req);
  if (!result.ok) return aiErrorResponse(result.error);

  let generationId: string | null = null;
  if (result.value.save && guard.mode === "user") {
    const { data, error } = await guard.supabase
      .from("generations")
      .insert({
        user_id: guard.userId,
        kind: req.kind,
        title: result.value.title.slice(0, 200),
        input: req.input,
        output: result.value.output,
      })
      .select("id")
      .single();
    if (!error && data) generationId = data.id as string;
  }

  return NextResponse.json({
    ok: true,
    kind: req.kind,
    title: result.value.title,
    output: result.value.output,
    generationId,
    warning: piiWarning(findings),
  });
}
