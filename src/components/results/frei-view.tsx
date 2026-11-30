import { Info } from "lucide-react";
import type { FreiOutput } from "@/lib/ai/schemas";
import { BulletList, ResultDocument, ResultSection } from "./section";

export function FreiView({ data }: { data: FreiOutput }) {
  return (
    <ResultDocument title={data.titel} subtitle={data.einleitung}>
      {data.abschnitte.map((a, i) => (
        <ResultSection key={`${i}-${a.ueberschrift}`} title={a.ueberschrift}>
          {a.text ? <p className="mb-2 leading-relaxed">{a.text}</p> : null}
          <BulletList items={a.punkte} />
        </ResultSection>
      ))}
      {data.hinweis ? (
        <p className="flex gap-2 rounded-2xl bg-primary-soft p-4 text-sm print:bg-transparent print:p-0">
          <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
          {data.hinweis}
        </p>
      ) : null}
    </ResultDocument>
  );
}
