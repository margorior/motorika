"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Mail } from "lucide-react";
import {
  loginAction,
  magicLinkAction,
  registerAction,
  type AuthState,
} from "@/lib/auth-actions";
import { t } from "@/lib/i18n";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";

const initial: AuthState = {};

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(loginAction, initial);
  return (
    <form action={action} className="space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      {state.error ? (
        <Alert tone="error" role="alert">
          {state.error}
        </Alert>
      ) : null}
      <Field label={t.auth.email} htmlFor="login-email">
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
        />
      </Field>
      <Field label={t.auth.password} htmlFor="login-password">
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </Field>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? t.common.loading : t.auth.submitLogin}
      </Button>
    </form>
  );
}

export function MagicLinkForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(magicLinkAction, initial);
  return (
    <form action={action} className="space-y-3" noValidate>
      <input type="hidden" name="next" value={next} />
      <div>
        <p className="font-semibold">{t.auth.magicLinkTitle}</p>
        <p className="text-sm text-muted">{t.auth.magicLinkText}</p>
      </div>
      {state.error ? (
        <Alert tone="error" role="alert">
          {state.error}
        </Alert>
      ) : null}
      {state.success ? (
        <Alert tone="success" role="status">
          {state.success}
        </Alert>
      ) : null}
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
          defaultValue={state.email}
        />
        <Button type="submit" variant="secondary" disabled={pending} className="shrink-0">
          <Mail aria-hidden className="size-4" />
          {t.auth.submitMagicLink}
        </Button>
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, initial);

  if (state.success) {
    return (
      <Alert tone="success" role="status" title={t.auth.registerTitle}>
        {state.success}
      </Alert>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error ? (
        <Alert tone="error" role="alert">
          {state.error}
        </Alert>
      ) : null}
      <Field label={t.auth.email} htmlFor="reg-email">
        <Input
          id="reg-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
        />
      </Field>
      <Field label={t.auth.password} htmlFor="reg-password" hint={t.auth.passwordHint}>
        <Input
          id="reg-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={10}
          required
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label={t.auth.displayName}
          htmlFor="reg-name"
          optional={t.common.optional}
          hint={t.auth.displayNameHint}
        >
          <Input id="reg-name" name="display_name" autoComplete="nickname" maxLength={80} />
        </Field>
        <Field label={t.auth.profession} htmlFor="reg-profession">
          <Select id="reg-profession" name="profession" defaultValue="psychomotorik">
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
          label={
            <>
              {t.auth.consentPrivacyPrefix}
              <Link href="/datenschutz" target="_blank" className="font-semibold text-primary underline">
                {t.auth.consentPrivacyLink}
              </Link>
              {t.auth.consentPrivacySuffix}
            </>
          }
        />
        <Checkbox name="consent_no_names" required label={t.auth.consentNoNames} />
      </div>
      <Button type="submit" className="w-full" size="lg" disabled={pending}>
        {pending ? t.common.loading : t.auth.submitRegister}
      </Button>
      <p className="text-xs text-muted">{t.auth.secureNote}</p>
    </form>
  );
}
