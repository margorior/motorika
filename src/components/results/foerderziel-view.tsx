import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import type { FoerderzielOutput } from "@/lib/ai/schemas";
import { BulletList, ResultDocument, ResultSection } from "./section";

export function FoerderzielView({ data, age }: { data: FoerderzielOutput; age?: number | null }) {
  const t = useT();
  const lang = useLang();
  const S = t.app.foerderziele.sections;
  return (
    <ResultDocument title={data.ziel} subtitle={data.kurzbeschreibung}>
      <ResultSection title={S.aktivitaeten}>
        <ul className="grid gap-3 md:grid-cols-2 print:grid-cols-2">
          {data.aktivitaeten.map((a, i) => (
            <li key={`${i}-${a.name}`} className="rounded-2xl bg-fill/70 p-4 print:border print:border-[#999]">
              <p className="font-semibold">{a.name}</p>
              <p className="mt-1 text-sm leading-relaxed text-ink/85">{a.beschreibung}</p>
              {a.alter ? <p className="mt-2 text-xs font-medium text-muted">{a.alter}</p> : null}
            </li>
          ))}
        </ul>
      </ResultSection>

      <ResultSection title={S.spiele}>
        <ul className="space-y-2.5">
          {data.spiele.map((s, i) => (
            <li key={`${i}-${s.name}`}>
              <span className="font-semibold">{s.name}:</span>{" "}
              <span className="text-ink/85">{s.beschreibung}</span>
            </li>
          ))}
        </ul>
      </ResultSection>

      <ResultSection title={S.arbeitsblaetter}>
        <ul className="grid gap-3 md:grid-cols-2">
          {data.arbeitsblaetter.map((w, i) => {
            const params = new URLSearchParams({ type: w.typ, topic: w.thema.slice(0, 80), goal: data.ziel.slice(0, 160) });
            if (age) params.set("age", String(age));
            return (
              <li key={`${i}-${w.typ}`} className="flex flex-col rounded-xl bg-primary-soft p-4 print:bg-transparent print:p-0">
                <p className="font-semibold">
                  {t.app.arbeitsblatt.types[w.typ]} · {w.thema}
                </p>
                <p className="mt-1 text-sm text-ink/85">{w.beschreibung}</p>
                <Link
                  href={lp(lang, `/app/arbeitsblatt/?${params.toString()}`)}
                  className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary no-print"
                >
                  {t.app.foerderziele.openGenerator}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </li>
            );
          })}
        </ul>
      </ResultSection>

      <div className="grid gap-7 md:grid-cols-2 print:grid-cols-2">
        <ResultSection title={S.materialien}>
          <BulletList items={data.materialien} />
        </ResultSection>
        <ResultSection title={S.beobachtung}>
          <BulletList items={data.beobachtungskriterien} />
        </ResultSection>
      </div>

      <ResultSection title={S.begruendung}>
        <p className="leading-relaxed">{data.begruendung.text}</p>
        {data.begruendung.ansaetze.length ? (
          <div className="mt-4">
            <p className="mb-1.5 text-sm font-semibold uppercase tracking-wide text-muted">{S.ansaetze}</p>
            <BulletList items={data.begruendung.ansaetze} />
          </div>
        ) : null}
        {data.begruendung.unsicherheit ? (
          <p className="mt-4 flex gap-2 rounded-2xl bg-primary-soft p-4 text-sm print:bg-transparent print:p-0">
            <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>
              <span className="font-semibold">{S.unsicherheit}: </span>
              {data.begruendung.unsicherheit}
            </span>
          </p>
        ) : null}
      </ResultSection>
    </ResultDocument>
  );
}
