import type { ReactNode } from "react";
import { ResultDocument, ResultSection } from "./section";

/**
 * Bericht als Dokument (Bildschirm und Druck). Der Text besteht aus Absätzen,
 * getrennt durch Leerzeilen; die erste Zeile eines mehrzeiligen Absatzes ist
 * dessen Überschrift (so erzeugt composeReport den Text).
 */
export function ReportDocument({ title, meta, text }: { title: string; meta?: ReactNode; text: string }) {
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <ResultDocument title={title} subtitle={meta}>
      {blocks.map((block, i) => {
        const [head, ...rest] = block.split("\n");
        return rest.length ? (
          <ResultSection key={`${i}-${head.slice(0, 20)}`} title={head}>
            <p className="whitespace-pre-line leading-relaxed text-body">{rest.join("\n")}</p>
          </ResultSection>
        ) : (
          <p key={`${i}-${head.slice(0, 20)}`} className="whitespace-pre-line leading-relaxed text-body">
            {block}
          </p>
        );
      })}
    </ResultDocument>
  );
}
