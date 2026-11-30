import type { Metadata } from "next";
import { Suspense } from "react";
import { Target } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { FoerderzielLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.foerderziele.title };

export default function Page() {
  return (
    <RequirePro>
      <PageHeader
        icon={<Target aria-hidden className="size-5" />}
        title={t.app.foerderziele.title}
        text={t.app.foerderziele.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <FoerderzielLoader />
      </Suspense>
    </RequirePro>
  );
}
