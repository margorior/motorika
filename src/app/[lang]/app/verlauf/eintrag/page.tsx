import type { Metadata } from "next";
import { Suspense } from "react";
import { ToolLoading } from "@/components/app/pro-gate";
import { VerlaufEntry } from "@/components/app/verlauf-entry";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.verlauf.title };
}

// Detailansicht eines gespeicherten Eintrags: /app/verlauf/eintrag/?id=<uuid>
export default function VerlaufEntryPage() {
  return (
    <Suspense fallback={<ToolLoading />}>
      <VerlaufEntry />
    </Suspense>
  );
}
