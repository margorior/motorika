import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { RegisterForm } from "@/components/auth/auth-forms";
import { DemoNotice } from "@/components/auth/demo-notice";
import { Card, CardBody } from "@/components/ui/card";
import { getDictionary, langFromParams, lp, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.auth.registerTitle, robots: { index: false } };
}

export default async function RegisterPage({ params }: LangPageProps) {
  const lang = await langFromParams(params);
  const t = getDictionary(lang);
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-extrabold">{t.auth.registerTitle}</h1>
      <p className="mt-2 text-muted">{t.auth.registerText}</p>

      <div className="mt-6 space-y-4">
        <DemoNotice lang={lang} />
        <Card>
          <CardBody>
            <RegisterForm />
          </CardBody>
        </Card>
        <div className="flex items-start gap-3 rounded-[var(--radius-card)] bg-primary-soft p-4 text-sm">
          <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
          <p>{t.app.privacyHint}</p>
        </div>
        <p className="text-center text-sm text-muted">
          {t.auth.haveAccount}{" "}
          <Link href={lp(lang, "/login/")} className="font-semibold text-primary underline underline-offset-4">
            {t.auth.toLogin}
          </Link>
        </p>
      </div>
    </div>
  );
}
