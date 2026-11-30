import { createRng, hashSeed } from "../worksheets/rng.ts";
import type { Library, RecommendationContext, ReportEvolution, ReportLevel } from "../library/types.ts";
import { capitalize, fill } from "./text.ts";

// Berichte aus Bausteinen: je Bereich Stand + Entwicklung + optionale Notiz.

export type ReportAudience = "team" | "eltern";

export type ReportEntry = {
  domain: string;
  level: ReportLevel;
  evolution: ReportEvolution | null;
  /** freie Notiz der Fachkraft (wird vor dem Speichern gefiltert) */
  note: string;
};

export type ReportInput = {
  /** Kürzel oder „das Kind“ – niemals ein Name */
  kind: string;
  audience: ReportAudience;
  entries: ReportEntry[];
  seed: number;
};

export type ReportSection = { domain: string; heading: string; text: string };

export type ComposedReport = {
  sections: ReportSection[];
  recommendations: string[];
  /** fertiger, bearbeitbarer Text */
  text: string;
};

export function composeReport(lib: Library, input: ReportInput, labels: { recommendations: string }): ComposedReport {
  const rng = createRng(hashSeed(input.seed, "report", input.audience));
  const kind = input.kind.trim() || (lib.lang === "fr" ? "l'enfant" : "das Kind");
  const sections: ReportSection[] = [];
  const recs: string[] = [];
  const contexts: RecommendationContext[] = input.audience === "eltern" ? ["zuhause", "schule"] : ["sitzung", "schule", "zuhause"];

  for (const entry of input.entries) {
    const tpl = lib.templates.domains[entry.domain];
    if (!tpl) continue;
    const bank = input.audience === "eltern" ? tpl.reportParents : tpl.report;
    const parts: string[] = [];
    const levelList = bank[entry.level] ?? [];
    if (levelList.length) parts.push(rng.pick(levelList));
    if (entry.evolution) {
      const evoList = bank[entry.evolution] ?? [];
      if (evoList.length) parts.push(rng.pick(evoList));
    }
    const note = entry.note.trim();
    if (note) parts.push(note.endsWith(".") || note.endsWith("!") || note.endsWith("?") ? note : `${note}.`);
    const text = parts.map((s) => capitalize(fill(s, { kind }))).join(" ");
    sections.push({
      domain: entry.domain,
      heading: lib.taxonomy.domains.find((d) => d.id === entry.domain)?.label ?? entry.domain,
      text,
    });
    // Empfehlungen nur, wo noch Förderbedarf besteht
    if (entry.level !== "erreicht" || entry.evolution === "rueckschritt") {
      const rec = contexts.map((ctx) => tpl.recommendations.find((r) => r.context === ctx)).find(Boolean);
      if (rec && !recs.includes(rec.text)) recs.push(rec.text);
    }
  }

  const text = [
    ...sections.map((s) => `${s.heading}\n${s.text}`),
    ...(recs.length ? [`${labels.recommendations}\n${recs.map((r) => `– ${r}`).join("\n")}`] : []),
  ].join("\n\n");

  return { sections, recommendations: recs, text };
}
