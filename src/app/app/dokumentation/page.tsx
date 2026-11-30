import type { Metadata } from "next";
import { Suspense } from "react";
import { FileText } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { BerichtLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.dokumentation.title };

export default function Page() {
  return (
    <RequirePro>
      <PageHeader
        icon={<FileText aria-hidden className="size-5" />}
        title={t.app.dokumentation.title}
        text={t.app.dokumentation.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <BerichtLoader />
      </Suspense>
    </RequirePro>
  );
}
