"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { z } from "zod";
import { absoluteUrl, IS_DEMO } from "@/lib/config";
import { CONSENT_VERSIONS } from "@/lib/consent";
import { lp, type Dictionary } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { getSupabase } from "@/lib/supabase/client";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";

const emailSchema = z.email();

type Msg = { tone: "error" | "success"; text: string } | null;

function mapAuthError(t: Dictionary, error: { message?: string; code?: string; status?: number }): string {
  const m = (error.message ?? "").toLowerCase();
  const code = error.code;
  if (code === "invalid_credentials" || m.includes("invalid login")) return t.auth.errors.invalidCredentials;
  if (code === "email_not_confirmed" || m.includes("not confirmed")) return t.auth.errors.emailNotConfirmed;
  if (code === "weak_password") return t.auth.errors.weakPassword;
  if (code === "user_already_exists" || m.includes("already registered")) return t.auth.errors.userExists;
  if (code?.startsWith("over_") || error.status === 429 || m.includes("rate limit")) return t.auth.errors.rateLimited;
  return t.auth.errors.generic;
}

/** Nur interne Ziele unter /app zulassen (kein Open Redirect). */
function useNext(): string {
  const sp = useSearchParams();
  const lang = useLang();
  const fallback = lp(lang, "/app/");
  const next = sp.get("next") ?? fallback;
  return /^\/(de|fr)\/app(\/|$)/.test(next) ? next : fallback;
}

function MessageBox({ msg }: { msg: Msg }) {
  if (!msg) return null;
  return (
    <Alert tone={msg.tone} role={msg.tone === "error" ? "alert" : "status"}>
      {msg.text}
    </Alert>
  );
}

export function LoginForm() {
  const t = useT();
  const router = useRouter();
  const next = useNext();
  const [msg, setMsg] = useState<Msg>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const email = String(form.get("email") ?? "").trim();
        const password = String(form.get("password") ?? "");
        if (!emailSchema.safeParse(email).success) {
          setMsg({ tone: "error", text: t.auth.errors.invalidEmail });
          return;
        }
        startTransition(async () => {
          const supabase = getSupabase();
          if (!supabase) return;
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          if (error) setMsg({ tone: "error", text: mapAuthError(t, error) });
          else router.replace(next);
        });
      }}
    >
      <MessageBox msg={msg} />
      <Field label={t.auth.email} htmlFor="login-email">
        <Input id="login-email" name="email" type="email" autoComplete="email" required disabled={IS_DEMO} />
      </Field>
      <Field label={t.auth.password} htmlFor="login-password">
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          disabled={IS_DEMO}
        />
      </Field>
      <Button type="submit" className="w-full" size="lg" disabled={IS_DEMO || pending}>
        {pending ? t.common.loading : t.auth.submitLogin}
      </Button>
    </form>
  );
}

export function MagicLinkForm() {
  const t = useT();
  const lang = useLang();
  const [msg, setMsg] = useState<Msg>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-3"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
        if (!emailSchema.safeParse(email).success) {
          setMsg({ tone: "error", text: t.auth.errors.invalidEmail });
          return;
        }
        startTransition(async () => {
          const supabase = getSupabase();
          if (!supabase) return;
          const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: false, emailRedirectTo: absoluteUrl(lp(lang, "/app/")) },
          });
          // Aus Datenschutzgründen nicht verraten, ob ein Konto existiert.
          if (error && (error.status === 429 || error.code?.startsWith("over_"))) {
            setMsg({ tone: "error", text: t.auth.errors.rateLimited });
          } else {
            setMsg({ tone: "success", text: t.auth.magicLinkSent });
          }
        });
      }}
    >
      <div>
        <p className="font-semibold">{t.auth.magicLinkTitle}</p>
        <p className="text-sm text-muted">{t.auth.magicLinkText}</p>
      </div>
      <MessageBox msg={msg} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="magic-email" className="sr-only">
          {t.auth.email}
        </label>
        <Input
          id="magic-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t.auth.email}
          required
          disabled={IS_DEMO}
        />
        <Button type="submit" variant="secondary" disabled={IS_DEMO || pending} className="shrink-0">
          <Mail aria-hidden className="size-4" />
          {t.auth.submitMagicLink}
        </Button>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const t = useT();
  const lang = useLang();
  const router = useRouter();
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  if (done) {
    return (
      <Alert tone="success" role="status" title={t.auth.registerTitle}>
        {t.auth.registerSuccess}
      </Alert>
    );
  }

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const email = String(form.get("email") ?? "").trim();
        const password = String(form.get("password") ?? "");
        const displayName = String(form.get("display_name") ?? "").trim().slice(0, 80);
        const professionRaw = String(form.get("profession") ?? "andere");
        const profession = ["psychomotorik", "ergotherapie", "andere"].includes(professionRaw)
          ? professionRaw
          : "andere";
        if (!emailSchema.safeParse(email).success) return setMsg({ tone: "error", text: t.auth.errors.invalidEmail });
        if (password.length < 10) return setMsg({ tone: "error", text: t.auth.errors.weakPassword });
        if (form.get("consent_privacy") !== "on" || form.get("consent_no_names") !== "on") {
          return setMsg({ tone: "error", text: t.auth.consentRequired });
        }
        startTransition(async () => {
          const supabase = getSupabase();
          if (!supabase) return;
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: absoluteUrl(lp(lang, "/app/")),
              // Der Datenbank-Trigger legt daraus Profil und consent_events
              // (mit Server-Zeitstempel) an.
              data: {
                display_name: displayName,
                profession,
                locale: lang,
                consent_privacy_version: CONSENT_VERSIONS.privacy_policy,
                consent_no_child_identifiers_version: CONSENT_VERSIONS.no_child_identifiers,
              },
            },
          });
          if (error) setMsg({ tone: "error", text: mapAuthError(t, error) });
          else if (data.session) router.replace(lp(lang, "/app/"));
          else setDone(true);
        });
      }}
    >
      <MessageBox msg={msg} />
      <Field label={t.auth.email} htmlFor="reg-email">
        <Input id="reg-email" name="email" type="email" autoComplete="email" required disabled={IS_DEMO} />
      </Field>
      <Field label={t.auth.password} htmlFor="reg-password" hint={t.auth.passwordHint}>
        <Input
          id="reg-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
          disabled={IS_DEMO}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t.auth.displayName} htmlFor="reg-name" optional={t.common.optional} hint={t.auth.displayNameHint}>
          <Input id="reg-name" name="display_name" autoComplete="nickname" maxLength={80} disabled={IS_DEMO} />
        </Field>
        <Field label={t.auth.profession} htmlFor="reg-profession">
          <Select id="reg-profession" name="profession" defaultValue="psychomotorik" disabled={IS_DEMO}>
            {Object.entries(t.auth.professions).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="rounded-[var(--radius-field)] border border-line bg-bg px-3 py-2">
        <Checkbox
          name="consent_privacy"
          required
          disabled={IS_DEMO}
          label={
            <>
              {t.auth.consentPrivacyPrefix}
              <Link href={lp(lang, "/datenschutz/")} target="_blank" className="font-semibold text-primary underline">
                {t.auth.consentPrivacyLink}
              </Link>
              {t.auth.consentPrivacySuffix}
            </>
          }
        />
        <Checkbox name="consent_no_names" required disabled={IS_DEMO} label={t.auth.consentNoNames} />
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={IS_DEMO || pending}>
        {pending ? t.common.loading : t.auth.submitRegister}
      </Button>
      <p className="text-xs text-muted">{t.auth.secureNote}</p>
    </form>
  );
}
