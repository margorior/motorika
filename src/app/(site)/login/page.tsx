import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm, MagicLinkForm } from "@/components/auth/auth-forms";
import { DemoNotice } from "@/components/auth/demo-notice";
import { Card, CardBody } from "@/components/ui/card";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.auth.loginTitle, robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-bold">{t.auth.loginTitle}</h1>
      <p className="mt-2 text-muted">{t.auth.loginText}</p>

      <div className="mt-6 space-y-4">
        <DemoNotice />
        <Card>
          <CardBody className="space-y-6">
            <Suspense fallback={<p className="text-muted">{t.common.loading}</p>}>
              <LoginForm />
            </Suspense>
            <div className="border-t border-line pt-5">
              <MagicLinkForm />
            </div>
          </CardBody>
        </Card>
        <p className="text-center text-sm text-muted">
          {t.auth.noAccount}{" "}
          <Link href="/registrieren/" className="font-semibold text-primary underline underline-offset-4">
            {t.auth.toRegister}
          </Link>
        </p>
      </div>
    </div>
  );
}
