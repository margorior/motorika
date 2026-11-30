import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_CONFIGURED, SUPABASE_URL } from "@/lib/config";

// Supabase-Client im Browser. Die Sitzung liegt im localStorage (technisch
// notwendig für die Anmeldung, keine Cookies). Ohne Konfiguration: null (Demo).

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!SUPABASE_CONFIGURED) return null;
  if (typeof window === "undefined") return null;
  client ??= createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      // Verarbeitet Bestätigungs- und Magic-Links (#access_token=… im Fragment)
      detectSessionInUrl: true,
    },
  });
  return client;
}
