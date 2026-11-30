"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAppContext } from "@/lib/auth";
import { hasProAccess } from "@/lib/billing";
import { t } from "@/lib/i18n";
import { sanitizeInput } from "@/lib/privacy/pii";
import { createClient } from "@/lib/supabase/server";
import { GENERATION_KINDS } from "@/lib/supabase/types";

export type ActionResult = { ok: true; id?: string; message?: string } | { ok: false; error: string };

async function requireUser() {
  const ctx = await getAppContext();
  if (ctx.mode !== "user") return null;
  return ctx;
}

const saveSchema = z.object({
  kind: z.enum(GENERATION_KINDS),
  title: z.string().trim().min(1).max(200),
  input: z.record(z.string(), z.unknown()),
  output: z.record(z.string(), z.unknown()),
});

/** Speichert ein Ergebnis (z. B. Arbeitsblatt oder Material) im Verlauf. */
export async function saveGeneration(payload: unknown): Promise<ActionResult> {
  const ctx = await requireUser();
  if (!ctx) return { ok: false, error: t.app.verlauf.demoEmpty };
  if (!hasProAccess(ctx.profile)) return { ok: false, error: t.app.proGateTitle };

  const parsed = saveSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, error: t.common.unknownError };
  if (JSON.stringify(parsed.data).length > 200_000) return { ok: false, error: t.common.unknownError };

  // Auch gespeicherte Freitexte werden gefiltert.
  const { value } = sanitizeInput(parsed.data);
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("generations")
    .insert({ user_id: ctx.userId, ...value })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: t.common.unknownError };
  revalidatePath("/app/verlauf");
  return { ok: true, id: data.id as string };
}

export async function deleteGeneration(id: string): Promise<ActionResult> {
  const ctx = await requireUser();
  if (!ctx) return { ok: false, error: t.app.unauthorized };
  const supabase = await createClient();
  const { error } = await supabase.from("generations").delete().eq("id", id);
  if (error) return { ok: false, error: t.common.unknownError };
  revalidatePath("/app/verlauf");
  revalidatePath("/app");
  return { ok: true };
}

export async function setTemplate(id: string, isTemplate: boolean): Promise<ActionResult> {
  const ctx = await requireUser();
  if (!ctx) return { ok: false, error: t.app.unauthorized };
  const supabase = await createClient();
  const { error } = await supabase.from("generations").update({ is_template: isTemplate }).eq("id", id);
  if (error) return { ok: false, error: t.common.unknownError };
  revalidatePath("/app/verlauf");
  return { ok: true };
}

export async function updateRetention(days: number): Promise<ActionResult> {
  const ctx = await requireUser();
  if (!ctx) return { ok: false, error: t.app.unauthorized };
  if (![30, 90, 365].includes(days)) return { ok: false, error: t.common.unknownError };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ retention_days: days }).eq("id", ctx.userId);
  if (error) return { ok: false, error: t.common.unknownError };
  revalidatePath("/app/datenschutz");
  return { ok: true, message: t.app.datenschutz.retentionSaved };
}

/** Art. 17 DSGVO: Konto und alle Daten endgültig löschen. */
export async function deleteAccount(confirmation: string): Promise<ActionResult> {
  const ctx = await requireUser();
  if (!ctx) return { ok: false, error: t.app.unauthorized };
  if (confirmation.trim() !== t.app.datenschutz.deleteWord) {
    return { ok: false, error: t.app.datenschutz.deleteMismatch };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false, error: t.common.unknownError };
  await supabase.auth.signOut({ scope: "local" });
  redirect("/konto-geloescht");
}
