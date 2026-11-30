import { z } from "zod";
import { getDictionary, type Dictionary } from "@/lib/i18n";
import { sanitizeInput } from "@/lib/privacy/pii";
import { getSupabase } from "@/lib/supabase/client";
import { GENERATION_KINDS, type GenerationKind, type GenerationRow } from "@/lib/supabase/types";

// Datenzugriff im Browser. Alle Abfragen laufen mit der Sitzung der
// angemeldeten Person; Row Level Security begrenzt sie auf eigene Daten.

export type Result<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

const LIST_FIELDS = "id, user_id, kind, title, is_template, created_at, expires_at";
export type GenerationListItem = Omit<GenerationRow, "input" | "output">;

function db() {
  const supabase = getSupabase();
  if (!supabase) throw new Error("demo");
  return supabase;
}

export async function listGenerations(opts: { limit?: number; templatesOnly?: boolean } = {}, t: Dictionary = getDictionary()): Promise<
  Result<GenerationListItem[]>
> {
  try {
    let q = db()
      .from("generations")
      .select(LIST_FIELDS)
      .order("created_at", { ascending: false })
      .limit(opts.limit ?? 100);
    if (opts.templatesOnly) q = q.eq("is_template", true);
    const { data, error } = await q;
    if (error) return { ok: false, error: t.app.verlauf.loadError };
    return { ok: true, data: (data ?? []) as GenerationListItem[] };
  } catch {
    return { ok: false, error: t.app.verlauf.demoEmpty };
  }
}

export async function getGeneration(id: string, kind?: GenerationKind): Promise<GenerationRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = getSupabase();
  if (!supabase) return null;
  let q = supabase.from("generations").select("*").eq("id", id);
  if (kind) q = q.eq("kind", kind);
  const { data } = await q.maybeSingle<GenerationRow>();
  return data ?? null;
}

const saveSchema = z.object({
  kind: z.enum(GENERATION_KINDS),
  title: z.string().trim().min(1).max(200),
  input: z.record(z.string(), z.unknown()),
  output: z.record(z.string(), z.unknown()),
});

/** Speichert ein Ergebnis (z. B. Arbeitsblatt oder Material) im Verlauf. */
export async function saveGeneration(payload: unknown, t: Dictionary = getDictionary()): Promise<Result<{ id: string }>> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: t.app.verlauf.demoEmpty };
  const parsed = saveSchema.safeParse(payload);
  if (!parsed.success || JSON.stringify(parsed.data).length > 200_000) {
    return { ok: false, error: t.common.unknownError };
  }
  const { data: session } = await supabase.auth.getSession();
  const userId = session.session?.user.id;
  if (!userId) return { ok: false, error: t.app.unauthorized };

  // Auch gespeicherte Freitexte werden gefiltert.
  const { value } = sanitizeInput(parsed.data);
  const { data, error } = await supabase
    .from("generations")
    .insert({ user_id: userId, ...value })
    .select("id")
    .single();
  if (error || !data) return { ok: false, error: t.common.unknownError };
  return { ok: true, data: { id: data.id as string } };
}

export async function deleteGeneration(id: string, t: Dictionary = getDictionary()): Promise<Result> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: t.app.verlauf.demoEmpty };
  const { error } = await supabase.from("generations").delete().eq("id", id);
  return error ? { ok: false, error: t.common.unknownError } : { ok: true, data: undefined };
}

export async function setTemplate(id: string, isTemplate: boolean, t: Dictionary = getDictionary()): Promise<Result> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: t.app.verlauf.demoEmpty };
  const { error } = await supabase.from("generations").update({ is_template: isTemplate }).eq("id", id);
  return error ? { ok: false, error: t.common.unknownError } : { ok: true, data: undefined };
}

export async function updateRetention(userId: string, days: 30 | 90 | 365, t: Dictionary = getDictionary()): Promise<Result> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: t.app.datenschutz.demoDisabled };
  const { error } = await supabase.from("profiles").update({ retention_days: days }).eq("id", userId);
  return error ? { ok: false, error: t.common.unknownError } : { ok: true, data: undefined };
}

/** Art. 20 DSGVO: alle Daten des Kontos als JSON-Datei (im Browser erzeugt). */
export async function exportAccountData(t: Dictionary = getDictionary()): Promise<Result<Blob>> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: t.app.datenschutz.demoDisabled };
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return { ok: false, error: t.app.unauthorized };

  const [profile, consents, generations, childProfiles] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("consent_events").select("kind, version, created_at").order("created_at"),
    supabase
      .from("generations")
      .select("id, kind, title, input, output, is_template, created_at, expires_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("child_profiles")
      .select("id, pseudonym, data, recent_exercises, created_at, updated_at")
      .order("updated_at", { ascending: false }),
  ]);
  if (profile.error || consents.error || generations.error || childProfiles.error) {
    return { ok: false, error: t.app.datenschutz.exportError };
  }

  const payload = {
    format: "motorika-export",
    version: 2,
    exported_at: new Date().toISOString(),
    account: { id: user.id, email: user.email ?? null, created_at: user.created_at },
    profile: profile.data ?? null,
    consent_events: consents.data ?? [],
    generations: generations.data ?? [],
    // pseudonymisierte Kinderprofile (nur Kürzel)
    child_profiles: childProfiles.data ?? [],
  };
  return {
    ok: true,
    data: new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" }),
  };
}

/** Art. 17 DSGVO: Konto und alle Daten endgültig löschen (RPC delete_my_account). */
export async function deleteAccount(t: Dictionary = getDictionary()): Promise<Result> {
  const supabase = getSupabase();
  if (!supabase) return { ok: false, error: t.app.datenschutz.demoDisabled };
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { ok: false, error: t.common.unknownError };
  // Der Nutzer existiert nicht mehr – nur die lokale Sitzung entfernen.
  await supabase.auth.signOut({ scope: "local" });
  return { ok: true, data: undefined };
}
