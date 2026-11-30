import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PrivacyCenter } from "@/components/app/privacy-center";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.datenschutz.title };

export default function DatenschutzCenterPage() {
  return (
    <>
      <PageHeader
        icon={<ShieldCheck aria-hidden className="size-5" />}
        title={t.app.datenschutz.title}
        text={t.app.datenschutz.text}
      />
      <PrivacyCenter />
    </>
  );
}
