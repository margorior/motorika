import type { Metadata } from "next";
import { Suspense } from "react";
import { History } from "lucide-react";
import { ToolLoading } from "@/components/app/pro-gate";
import { VerlaufList } from "@/components/app/verlauf-list";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.verlauf.title };

export default function VerlaufPage() {
  return (
    <>
      <PageHeader
        icon={<History aria-hidden className="size-5" />}
        title={t.app.verlauf.title}
        text={t.app.verlauf.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <VerlaufList />
      </Suspense>
    </>
  );
}
