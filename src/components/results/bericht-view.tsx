import { useT } from "@/lib/i18n/client";
import type { Dictionary } from "@/lib/i18n";
import type { BerichtOutput } from "@/lib/ai/schemas";
import { BulletList, ResultDocument, ResultSection } from "./section";

export function berichtToText(data: BerichtOutput, t: Dictionary): string {
  const parts = [data.titel, ""];
  for (const a of data.abschnitte) parts.push(a.ueberschrift, a.text, "");
  if (data.empfehlungen.length) {
    parts.push(t.app.dokumentation.empfehlungen);
    for (const e of data.empfehlungen) parts.push(`- ${e}`);
  }
  return parts.join("\n").trim();
}

export function BerichtView({ data, meta }: { data: BerichtOutput; meta?: string }) {
  const t = useT();
  return (
    <ResultDocument title={data.titel} subtitle={meta}>
      {data.abschnitte.map((a, i) => (
        <ResultSection key={`${i}-${a.ueberschrift}`} title={a.ueberschrift}>
          <p className="whitespace-pre-line leading-relaxed">{a.text}</p>
        </ResultSection>
      ))}
      {data.empfehlungen.length ? (
        <ResultSection title={t.app.dokumentation.empfehlungen}>
          <BulletList items={data.empfehlungen} />
        </ResultSection>
      ) : null}
    </ResultDocument>
  );
}
