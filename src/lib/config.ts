// Öffentliche Konfiguration – wird beim Build (next build) fest eingebaut.
// Alle Werte sind absichtlich öffentlich: Die Supabase-„anon“-Schlüssel sind
// für den Browser gedacht, geschützt wird über Row Level Security in der Datenbank.
// Geheimnisse (KI-Schlüssel, AWS) liegen NUR als Secrets der Edge Function.

// Supabase-URL normalisieren: nur https://xxx.supabase.co behalten,
// auch wenn versehentlich „/rest/v1/“ oder „/“ mitkopiert wurde.
const RAW_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_URL = RAW_URL.trim()
  .replace(/\/+$/, "")
  .replace(/\/(rest|auth|storage|functions)\/v1$/i, "")
  .replace(/\/+$/, "");

export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();

/** Supabase beim Build konfiguriert? Sonst läuft die Seite im Demo-Modus. */
export const SUPABASE_CONFIGURED =
  SUPABASE_URL.startsWith("https://") && SUPABASE_ANON_KEY.length > 20;

/** Demo-Modus: Profi-Bereich ohne Anmeldung ansehen, nichts wird gespeichert, keine KI. */
export const IS_DEMO = !SUPABASE_CONFIGURED;

/** KI-Werkzeuge (Edge Function „ai“) im Browser anbieten. */
export const AI_ENABLED = SUPABASE_CONFIGURED && process.env.NEXT_PUBLIC_AI_ENABLED !== "false";

/** Pfad-Präfix auf GitHub Pages, z. B. "/motorika" (lokal leer). */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

/** Öffentliche Herkunft der Seite, z. B. https://margorior.github.io (ohne Pfad). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");

/** Abo-Sperre (Testphase: aus). Die Edge Function prüft zusätzlich serverseitig. */
export const PRO_GATE_ENABLED = process.env.NEXT_PUBLIC_PRO_GATE_ENABLED === "true";

/** Absolute URL innerhalb der Seite (für E-Mail-Links von Supabase Auth). */
export function absoluteUrl(path: string): string {
  const origin =
    SITE_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:3000");
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${origin}${BASE_PATH}${p}`;
}
