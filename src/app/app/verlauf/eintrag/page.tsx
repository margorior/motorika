import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolLoading } from "@/components/app/pro-gate";
import { VerlaufEntry } from "@/components/app/verlauf-entry";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.app.verlauf.title };

// Detailansicht eines gespeicherten Eintrags: /app/verlauf/eintrag/?id=<uuid>
export default function VerlaufEntryPage() {
  return (
    <Suspense fallback={<ToolLoading />}>
      <VerlaufEntry />
    </Suspense>
  );
}
