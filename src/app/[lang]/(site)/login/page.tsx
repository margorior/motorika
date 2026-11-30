import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm, MagicLinkForm } from "@/components/auth/auth-forms";
import { DemoNotice } from "@/components/auth/demo-notice";
import { Card, CardBody } from "@/components/ui/card";
import { AUTH_EMAILS_ENABLED } from "@/lib/config";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.auth.loginTitle, robots: { index: false } };
}

export default async function LoginPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-extrabold">{t.auth.loginTitle}</h1>
      <p className="mt-2 text-muted">{t.auth.loginText}</p>

      <div className="mt-6 space-y-4">
        <DemoNotice lang={lang} />
        <Card>
          <CardBody className="space-y-6">
            <Suspense fallback={<p className="text-muted">{t.common.loading}</p>}>
              <LoginForm />
            </Suspense>
            {AUTH_EMAILS_ENABLED && (
              <div className="border-t border-line pt-5">
                <MagicLinkForm />
              </div>
            )}
          </CardBody>
        </Card>
        <p className="text-center text-sm text-muted">
          {t.auth.noAccount}{" "}
          <Link href={lp(lang, "/registrieren/")} className="font-semibold text-primary underline underline-offset-4">
            {t.auth.toRegister}
          </Link>
        </p>
      </div>
    </div>
  );
}
