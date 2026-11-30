import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm, MagicLinkForm } from "@/components/auth/auth-forms";
import { Alert } from "@/components/ui/alert";
import { Card, CardBody } from "@/components/ui/card";
import { isSupabaseConfigured } from "@/lib/env";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.auth.loginTitle, robots: { index: false } };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const nextRaw = typeof sp.next === "string" ? sp.next : "/app";
  const next = nextRaw.startsWith("/app") ? nextRaw : "/app";
  const linkError = sp.fehler === "link";
  const configured = isSupabaseConfigured();

  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-bold">{t.auth.loginTitle}</h1>
      <p className="mt-2 text-muted">{t.auth.loginText}</p>

      <div className="mt-6 space-y-4">
        {!configured ? (
          <Alert tone="warning" title={t.auth.notConfiguredTitle}>
            {t.auth.notConfiguredText}
          </Alert>
        ) : null}
        {linkError ? <Alert tone="error">{t.auth.errors.callbackFailed}</Alert> : null}

        <Card>
          <CardBody className="space-y-6">
            <LoginForm next={next} />
            <div className="border-t border-line pt-5">
              <MagicLinkForm next={next} />
            </div>
          </CardBody>
        </Card>

        <p className="text-center text-sm text-muted">
          {t.auth.noAccount}{" "}
          <Link href="/registrieren" className="font-semibold text-primary underline underline-offset-4">
            {t.auth.toRegister}
          </Link>
        </p>
      </div>
    </div>
  );
}
