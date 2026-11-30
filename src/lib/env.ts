import "server-only";

// Zentrale, rein serverseitige Auswertung der Umgebungsvariablen.
// Die App muss ohne jede Variable bauen und laufen (eingeschränkter Modus).

function flag(value: string | undefined, fallback = false): boolean {
  if (value === undefined || value === "") return fallback;
  return ["1", "true", "yes", "on"].includes(value.trim().toLowerCase());
}

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return supabaseUrl.startsWith("http") && supabaseAnonKey.length > 20;
}

/** Lokale Vorschau des Profi-Bereichs ohne Supabase (nichts wird gespeichert). */
export function isDemoMode(): boolean {
  return !isSupabaseConfigured() && flag(process.env.DEMO_MODE);
}

export type AIProvider = "anthropic" | "bedrock";

export function aiProvider(): AIProvider {
  return process.env.AI_PROVIDER?.trim().toLowerCase() === "bedrock"
    ? "bedrock"
    : "anthropic";
}

export function isAIConfigured(): boolean {
  if (aiProvider() === "bedrock") {
    return Boolean(
      process.env.AWS_BEARER_TOKEN_BEDROCK ||
        (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) ||
        process.env.AWS_PROFILE,
    );
  }
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export function proGateEnabled(): boolean {
  return flag(process.env.PRO_GATE_ENABLED, false);
}

export function aiDailyLimit(): number {
  const n = Number.parseInt(process.env.AI_DAILY_LIMIT ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : 40;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}
