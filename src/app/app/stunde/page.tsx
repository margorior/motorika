import type { Metadata } from "next";
import { Suspense } from "react";
import { ClipboardList } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { StundeLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.stunde.title };

export default function Page() {
  return (
    <RequirePro>
      <PageHeader
        icon={<ClipboardList aria-hidden className="size-5" />}
        title={t.app.stunde.title}
        text={t.app.stunde.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <StundeLoader />
      </Suspense>
    </RequirePro>
  );
}
