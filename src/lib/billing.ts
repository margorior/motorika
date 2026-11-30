import "server-only";
import { proGateEnabled } from "@/lib/env";
import type { Profile } from "@/lib/supabase/types";

/**
 * Zugriff auf Profi-Funktionen.
 *
 * Testphase: PRO_GATE_ENABLED=false (Standard) → alle angemeldeten Personen
 * haben Zugriff. Mit PRO_GATE_ENABLED=true zählt profiles.plan.
 *
 * Erweiterungspunkt Bezahlung (z. B. Stripe):
 *   1. Checkout-Session serverseitig erstellen (Route Handler /api/billing/checkout),
 *   2. Webhook /api/billing/webhook prüft die Signatur und setzt mit dem
 *      service_role-Key `profiles.plan = 'pro'` (Clients können plan nicht ändern,
 *      siehe Spaltenrechte in der Migration),
 *   3. `startCheckoutUrl()` unten auf die Checkout-Route zeigen lassen.
 */
export function hasProAccess(profile: Pick<Profile, "plan"> | null | undefined): boolean {
  if (!proGateEnabled()) return true;
  return profile?.plan === "pro";
}

/** Ziel des Buttons „Abo abschließen“. null = Bezahlung noch nicht aktiv. */
export function startCheckoutUrl(): string | null {
  return null;
}
