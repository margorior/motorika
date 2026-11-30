import type { Metadata } from "next";
import { Suspense } from "react";
import { PenLine } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { ArbeitsblattLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.arbeitsblatt.title };

export default function Page() {
  return (
    <RequirePro>
      <PageHeader
        icon={<PenLine aria-hidden className="size-5" />}
        title={t.app.arbeitsblatt.title}
        text={t.app.arbeitsblatt.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <ArbeitsblattLoader />
      </Suspense>
    </RequirePro>
  );
}
