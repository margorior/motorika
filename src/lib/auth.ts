import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/types";

export type AppContext =
  | { mode: "unconfigured" }
  | { mode: "demo" }
  | { mode: "anonymous" }
  | {
      mode: "user";
      userId: string;
      email: string;
      profile: Profile | null;
    };

/** Liest Sitzung und Profil (einmal pro Request, per React cache). */
export const getAppContext = cache(async (): Promise<AppContext> => {
  // Immer zur Anfragezeit auswerten (Sitzung, DEMO_MODE) – nie statisch vorrendern.
  await connection();
  if (!isSupabaseConfigured()) {
    return isDemoMode() ? { mode: "demo" } : { mode: "unconfigured" };
  }
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { mode: "anonymous" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", data.user.id)
    .maybeSingle<Profile>();

  return {
    mode: "user",
    userId: data.user.id,
    email: data.user.email ?? "",
    profile: profile ?? null,
  };
});

/** Für Seiten im Profi-Bereich: leitet nicht angemeldete Personen zum Login. */
export async function requireAppContext(next = "/app") {
  const ctx = await getAppContext();
  if (ctx.mode === "anonymous") {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }
  return ctx;
}
