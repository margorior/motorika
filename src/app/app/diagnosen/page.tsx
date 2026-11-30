import type { Metadata } from "next";
import { Suspense } from "react";
import { Stethoscope } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { DiagnoseLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.diagnosen.title };

export default function Page() {
  return (
    <RequirePro>
      <PageHeader
        icon={<Stethoscope aria-hidden className="size-5" />}
        title={t.app.diagnosen.title}
        text={t.app.diagnosen.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <DiagnoseLoader />
      </Suspense>
    </RequirePro>
  );
}
