import { useT } from "@/lib/i18n/client";
import type { StundeOutput } from "@/lib/ai/schemas";
import { BulletList, ResultDocument, ResultSection } from "./section";

export function StundeView({ data, meta }: { data: StundeOutput; meta?: string }) {
  const t = useT();
  const S = t.app.stunde.sections;
  const phases = [
    { key: "einstieg", label: S.einstieg, phase: data.ablauf.einstieg },
    { key: "hauptteil", label: S.hauptteil, phase: data.ablauf.hauptteil },
    { key: "abschluss", label: S.abschluss, phase: data.ablauf.abschluss },
  ] as const;
  const total = phases.reduce((sum, p) => sum + (p.phase.minuten || 0), 0);

  return (
    <ResultDocument
      title={data.titel}
      subtitle={
        <>
          {meta ? <span className="font-medium text-ink">{meta} · </span> : null}
          {t.app.stunde.totalMinutes(total)}
          {data.kurzbeschreibung ? <p className="mt-2 text-ink/80">{data.kurzbeschreibung}</p> : null}
        </>
      }
    >
      <div className="grid gap-7 md:grid-cols-2 print:grid-cols-2">
        <ResultSection title={S.ziele}>
          <BulletList items={data.ziele} />
        </ResultSection>
        <ResultSection title={S.material}>
          <BulletList items={data.material} />
        </ResultSection>
      </div>

      <ResultSection title={S.ablauf}>
        <ol className="space-y-4">
          {phases.map(({ key, label, phase }) => (
            <li key={key} className="break-inside-avoid rounded-xl border border-line p-4 print:border-[#999]">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-display text-base font-bold">
                  {label}
                  {phase.titel ? <span className="font-sans font-medium text-muted"> – {phase.titel}</span> : null}
                </p>
                <span className="shrink-0 rounded-full bg-primary-soft px-2.5 py-0.5 text-sm font-semibold text-primary-hover print:bg-transparent">
                  {phase.minuten} {t.common.minutes}
                </span>
              </div>
              <ul className="mt-3 space-y-3">
                {phase.aktivitaeten.map((a, i) => (
                  <li key={`${i}-${a.name}`} className="grid gap-1 sm:grid-cols-[1fr_auto] sm:gap-4">
                    <div>
                      <p className="font-semibold">{a.name}</p>
                      <p className="text-sm leading-relaxed text-ink/85">{a.beschreibung}</p>
                    </div>
                    <span className="text-sm text-muted sm:text-right">
                      {a.minuten} {t.common.minutes}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </ResultSection>

      <ResultSection title={S.differenzierung}>
        <div className="grid gap-4 md:grid-cols-2 print:grid-cols-2">
          <div className="rounded-xl bg-bg p-4 print:bg-transparent print:p-0">
            <p className="mb-1.5 text-sm font-semibold uppercase tracking-wide text-muted">{S.leichter}</p>
            <BulletList items={data.differenzierung.leichter} />
          </div>
          <div className="rounded-xl bg-bg p-4 print:bg-transparent print:p-0">
            <p className="mb-1.5 text-sm font-semibold uppercase tracking-wide text-muted">{S.schwerer}</p>
            <BulletList items={data.differenzierung.schwerer} />
          </div>
        </div>
      </ResultSection>

      <div className="grid gap-7 md:grid-cols-2 print:grid-cols-2">
        <ResultSection title={S.varianten}>
          <BulletList items={data.varianten} />
        </ResultSection>
        <ResultSection title={S.beobachtung}>
          <BulletList items={data.beobachtungskriterien} />
        </ResultSection>
        <ResultSection title={S.dokumentation}>
          <BulletList items={data.dokumentation} />
        </ResultSection>
        <ResultSection title={S.hausaufgabe}>
          <p className="rounded-xl bg-accent-soft p-4 leading-relaxed print:bg-transparent print:p-0">
            {data.hausaufgabe}
          </p>
        </ResultSection>
      </div>

      {data.hinweise.length ? (
        <ResultSection title={S.hinweise}>
          <BulletList items={data.hinweise} />
        </ResultSection>
      ) : null}
    </ResultDocument>
  );
}
