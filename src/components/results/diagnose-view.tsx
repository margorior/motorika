import { TriangleAlert } from "lucide-react";

import { useT } from "@/lib/i18n/client";
import type { DiagnoseOutput } from "@/lib/ai/schemas";
import { BulletList, ResultDocument, ResultSection } from "./section";

export function DiagnoseView({ data }: { data: DiagnoseOutput }) {
  const t = useT();
  const S = t.app.diagnosen.sections;
  return (
    <ResultDocument title={data.diagnose}>
      <p className="flex gap-2 rounded-2xl bg-warn-soft p-4 text-sm text-ink">
        <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
        {t.app.diagnosen.disclaimer}
      </p>
      <ResultSection title={S.kurzinfo}>
        <p className="leading-relaxed">{data.kurzinfo}</p>
      </ResultSection>
      <ResultSection title={S.schwerpunkte}>
        <BulletList items={data.schwerpunkte} />
      </ResultSection>
      <ResultSection title={S.uebungen}>
        <ul className="grid gap-3 md:grid-cols-2 print:grid-cols-2">
          {data.uebungen.map((u, i) => (
            <li key={`${i}-${u.name}`} className="rounded-2xl bg-fill/70 p-4 print:border print:border-[#999]">
              <p className="font-semibold">{u.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/85">{u.beschreibung}</p>
              {u.foerderbereich ? (
                <p className="mt-2 text-xs font-semibold text-primary">{u.foerderbereich}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </ResultSection>
      <ResultSection title={S.stundenideen}>
        <ul className="space-y-3">
          {data.stundenideen.map((s, i) => (
            <li key={`${i}-${s.titel}`} className="rounded-2xl bg-fill/70 p-4 print:bg-transparent print:p-0">
              <p className="font-semibold">{s.titel}</p>
              <p className="mt-1 text-sm leading-relaxed">{s.ablauf}</p>
            </li>
          ))}
        </ul>
      </ResultSection>
      <div className="grid gap-7 md:grid-cols-2 print:grid-cols-2">
        <ResultSection title={S.foerderideen}>
          <BulletList items={data.foerderideen} />
        </ResultSection>
        <ResultSection title={S.hinweise}>
          <BulletList items={data.hinweise} />
        </ResultSection>
      </div>
    </ResultDocument>
  );
}
