"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { CONSENT_VERSIONS } from "@/lib/consent";
import { isSupabaseConfigured, siteUrl } from "@/lib/env";
import { t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; success?: string; email?: string };

const emailSchema = z.email();

function safeNext(next: FormDataEntryValue | null): string {
  const v = typeof next === "string" ? next : "";
  return v.startsWith("/app") && !v.startsWith("//") ? v : "/app";
}

function mapAuthError(message: string | undefined, code?: string): string {
  const m = (message ?? "").toLowerCase();
  if (code === "invalid_credentials" || m.includes("invalid login")) return t.auth.errors.invalidCredentials;
  if (code === "email_not_confirmed" || m.includes("not confirmed")) return t.auth.errors.emailNotConfirmed;
  if (code === "weak_password" || m.includes("password")) return t.auth.errors.weakPassword;
  if (code === "user_already_exists" || m.includes("already registered")) return t.auth.errors.userExists;
  if (
    code === "over_request_rate_limit" ||
    code === "over_email_send_rate_limit" ||
    m.includes("rate limit")
  )
    return t.auth.errors.rateLimited;
  return t.auth.errors.generic;
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: t.auth.notConfiguredText };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!emailSchema.safeParse(email).success) return { error: t.auth.errors.invalidEmail, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: mapAuthError(error.message, error.code), email };

  redirect(safeNext(formData.get("next")));
}

export async function magicLinkAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: t.auth.notConfiguredText };
  const email = String(formData.get("email") ?? "").trim();
  if (!emailSchema.safeParse(email).success) return { error: t.auth.errors.invalidEmail, email };

  const supabase = await createClient();
  const next = safeNext(formData.get("next"));
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: `${siteUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  // Aus Datenschutzgründen nicht verraten, ob ein Konto existiert.
  if (error && (error.code === "over_email_send_rate_limit" || error.status === 429)) {
    return { error: t.auth.errors.rateLimited, email };
  }
  return { success: t.auth.magicLinkSent, email };
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { error: t.auth.notConfiguredText };
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim().slice(0, 80);
  const professionRaw = String(formData.get("profession") ?? "andere");
  const profession = ["psychomotorik", "ergotherapie", "andere"].includes(professionRaw)
    ? professionRaw
    : "andere";
  const consentPrivacy = formData.get("consent_privacy") === "on";
  const consentNoNames = formData.get("consent_no_names") === "on";

  if (!emailSchema.safeParse(email).success) return { error: t.auth.errors.invalidEmail, email };
  if (password.length < 10) return { error: t.auth.errors.weakPassword, email };
  if (!consentPrivacy || !consentNoNames) return { error: t.auth.consentRequired, email };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/app`,
      // Der Datenbank-Trigger legt daraus Profil und consent_events
      // (mit Server-Zeitstempel) an.
      data: {
        display_name: displayName,
        profession,
        consent_privacy_version: CONSENT_VERSIONS.privacy_policy,
        consent_no_child_identifiers_version: CONSENT_VERSIONS.no_child_identifiers,
      },
    },
  });
  if (error) return { error: mapAuthError(error.message, error.code), email };

  // Ohne E-Mail-Bestätigung (lokale Entwicklung) gibt es sofort eine Sitzung.
  if (data.session) redirect("/app");
  return { success: t.auth.registerSuccess, email };
}

export async function logoutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
