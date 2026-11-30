import type { Metadata } from "next";
import { Suspense } from "react";
import { Dices } from "lucide-react";
import { RequirePro, ToolLoading } from "@/components/app/pro-gate";
import { MaterialLoader } from "@/components/app/tools/loaders";
import { PageHeader } from "@/components/ui/page-header";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.material.title };

export default function Page() {
  return (
    <RequirePro>
      <PageHeader
        icon={<Dices aria-hidden className="size-5" />}
        title={t.app.material.title}
        text={t.app.material.text}
      />
      <Suspense fallback={<ToolLoading />}>
        <MaterialLoader />
      </Suspense>
    </RequirePro>
  );
}
