import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseAnonKey, supabaseUrl } from "@/lib/env";

/**
 * Supabase-Client mit der Sitzung der angemeldeten Person (Cookie).
 * Alle Abfragen laufen mit deren Rechten – RLS schützt die Daten.
 */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // In Server Components dürfen keine Cookies gesetzt werden.
          // Die Sitzung wird stattdessen im Proxy (src/proxy.ts) erneuert.
        }
      },
    },
  });
}

/** Anonymer Client ohne Cookies – nur für öffentliche Daten (Übungskatalog). */
export function createPublicClient() {
  return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
