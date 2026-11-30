import { PRO_GATE_ENABLED } from "@/lib/config";
import type { Profile } from "@/lib/supabase/types";

/**
 * Zugriff auf Profi-Funktionen (Anzeige im Browser).
 *
 * Testphase: NEXT_PUBLIC_PRO_GATE_ENABLED nicht gesetzt → alle angemeldeten
 * Personen haben Zugriff. Die eigentliche Prüfung für KI-Anfragen erfolgt
 * serverseitig in der Edge Function (Secret PRO_GATE_ENABLED + profiles.plan).
 *
 * Erweiterungspunkt Bezahlung (z. B. Stripe):
 *   1. Checkout über eine weitere Edge Function erstellen,
 *   2. Webhook-Function prüft die Signatur und setzt mit dem service_role-Key
 *      `profiles.plan = 'pro'` (Clients können plan nicht ändern, siehe
 *      Spaltenrechte in der Migration),
 *   3. `startCheckoutUrl()` auf den Checkout zeigen lassen.
 */
export function hasProAccess(profile: Pick<Profile, "plan"> | null | undefined): boolean {
  if (!PRO_GATE_ENABLED) return true;
  return profile?.plan === "pro";
}

/** Ziel des Buttons „Abo abschließen“. null = Bezahlung noch nicht aktiv. */
export function startCheckoutUrl(): string | null {
  return null;
}
