import { SUPABASE_CONFIGURED, SUPABASE_URL } from "@/lib/config";

// GitHub Pages erlaubt keine eigenen HTTP-Header. Die Content-Security-Policy
// wird deshalb als <meta> ausgeliefert (frame-ancestors ist dort nicht möglich).
// Keine externen Skripte, Schriften oder Tracker: Schriften hostet next/font selbst.

const isDev = process.env.NODE_ENV === "development";
const supabaseOrigin = SUPABASE_CONFIGURED ? new URL(SUPABASE_URL).origin : "";

export const CSP = [
  "default-src 'self'",
  // 'unsafe-inline': Inline-Bootstrap-Skripte des statischen Next-Exports (ohne Nonce möglich)
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self'${supabaseOrigin ? ` ${supabaseOrigin}` : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");
