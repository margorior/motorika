import type { Metadata } from "next";
import { CircleCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.datenschutz.deleted, robots: { index: false } };

export default function AccountDeletedPage() {
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 text-center">
      <CircleCheck aria-hidden className="mx-auto size-12 text-primary" />
      <h1 className="mt-4 text-3xl font-bold">{t.app.datenschutz.deleted}</h1>
      <p className="mt-3 text-muted">{t.app.datenschutz.deletedText}</p>
      <div className="mt-8">
        <ButtonLink href="/">{t.common.toHome}</ButtonLink>
      </div>
    </div>
  );
}
