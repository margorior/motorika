import { absoluteUrl } from "@/lib/config";
import { lp, type Locale } from "@/lib/i18n";

// Elternplan per Link/QR-Code. Der Link enthält NUR Übungsnummern, und zwar im
// Fragment (#…): kein Kürzel, kein Alter, keine Diagnose, keine Konto- oder
// Profil-ID. Das Fragment wird vom Browser nicht an den Server gesendet.

export const MAX_PLAN_EXERCISES = 6;

const ID = /^(gm|fm|ps)-\d{3}$/;

/** Übungsnummern → Fragment, z. B. "gm-001.fm-012". */
export function encodePlan(ids: readonly string[]): string {
  return cleanPlan(ids).join(".");
}

/** Fragment → gültige, eindeutige Übungsnummern (alles andere wird verworfen). */
export function decodePlan(hash: string): string[] {
  return cleanPlan(hash.replace(/^#/, "").split(/[.,]/));
}

export function cleanPlan(ids: readonly string[]): string[] {
  const out: string[] = [];
  for (const raw of ids) {
    const id = String(raw).trim().toLowerCase();
    if (ID.test(id) && !out.includes(id)) out.push(id);
    if (out.length >= MAX_PLAN_EXERCISES) break;
  }
  return out;
}

/** Absoluter Link zur Elternseite mit den gewählten Übungen. */
export function planUrl(lang: Locale, ids: readonly string[]): string {
  return `${absoluteUrl(lp(lang, "/eltern/plan/"))}#${encodePlan(ids)}`;
}
