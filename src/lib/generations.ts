import "server-only";
import { getAppContext } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { GenerationKind, GenerationRow } from "@/lib/supabase/types";

const LIST_FIELDS = "id, user_id, kind, title, is_template, created_at, expires_at";

export type GenerationListItem = Omit<GenerationRow, "input" | "output">;

export async function listGenerations(opts: {
  limit?: number;
  templatesOnly?: boolean;
} = {}): Promise<GenerationListItem[]> {
  const ctx = await getAppContext();
  if (ctx.mode !== "user") return [];
  const supabase = await createClient();
  let q = supabase
    .from("generations")
    .select(LIST_FIELDS)
    .order("created_at", { ascending: false })
    .limit(opts.limit ?? 100);
  if (opts.templatesOnly) q = q.eq("is_template", true);
  const { data } = await q;
  return (data ?? []) as GenerationListItem[];
}

/** Lädt einen gespeicherten Eintrag der angemeldeten Person (RLS). */
export async function getGeneration(
  id: string | undefined | null,
  kind?: GenerationKind,
): Promise<GenerationRow | null> {
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  const ctx = await getAppContext();
  if (ctx.mode !== "user") return null;
  const supabase = await createClient();
  let q = supabase.from("generations").select("*").eq("id", id);
  if (kind) q = q.eq("kind", kind);
  const { data } = await q.maybeSingle<GenerationRow>();
  return data ?? null;
}
