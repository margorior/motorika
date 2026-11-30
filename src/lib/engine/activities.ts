import type { Labeled, Library, ProblemInfo } from "../library/types.ts";
import { pickDiverse, rankExercises, targetWeights } from "./select.ts";
import { criteriaOf, label, recommendExercises, type Recommendation, type SessionParams } from "./session.ts";

// „Suche nach Problem/Förderziel“: gruppierte Vorschläge (Aktivitäten, Spiele,
// Arbeitsblätter, Material) plus Beschreibung des Problems und Hinweis.

export type ActivityResult = {
  focusDomains: Labeled[];
  activities: Recommendation[];
  games: Recommendation[];
  worksheets: { type: string; domain: string }[];
  materials: { type: string; domain: string }[];
  problems: (Labeled & ProblemInfo)[];
  disclaimer: string;
};

export function findActivities(lib: Library, p: SessionParams): ActivityResult {
  const activities = recommendExercises(lib, p, 6);
  const taken = new Set(activities.map((a) => a.exercise.id));
  // Spiele: gruppentaugliche, bewegte Übungen, die noch nicht genannt sind
  const { ranked } = rankExercises(lib, { ...criteriaOf(p), setting: "gruppe" }, { need: 6, salt: "games" });
  const gameEx = pickDiverse(
    ranked.filter((s) => (s.ex.settings.includes("gruppe") || s.ex.settings.includes("partner")) && s.ex.intensity >= 2),
    4,
    taken,
  );
  const gameRecs = recommendExercises(lib, { ...p, setting: "gruppe" }, 16).filter((r) => gameEx.some((g) => g.id === r.exercise.id));
  const games = gameEx
    .map((g) => gameRecs.find((r) => r.exercise.id === g.id))
    .filter((r): r is Recommendation => Boolean(r));

  const weights = targetWeights(lib, p.problems, p.domains, p.mainProblem);
  const focus = Object.entries(weights)
    .sort((a, b) => b[1] - a[1])
    .map(([d]) => d)
    .filter((d) => lib.templates.domains[d])
    .slice(0, 4);
  const domainsForTypes = focus.length
    ? focus
    : [...new Set(activities.flatMap((a) => Object.keys(a.exercise.domains)))].slice(0, 3);

  const worksheets: { type: string; domain: string }[] = [];
  const materials: { type: string; domain: string }[] = [];
  for (const d of domainsForTypes) {
    const tpl = lib.templates.domains[d];
    if (!tpl) continue;
    for (const type of tpl.worksheetTypes) if (!worksheets.some((w) => w.type === type)) worksheets.push({ type, domain: d });
    for (const type of tpl.materialTypes) if (!materials.some((m) => m.type === type)) materials.push({ type, domain: d });
  }

  return {
    focusDomains: focus.map((d) => ({ id: d, label: label(lib.taxonomy.domains, d) })),
    activities,
    games,
    worksheets: worksheets.slice(0, 4),
    materials: materials.slice(0, 4),
    problems: p.problems
      .filter((pid) => lib.templates.problems.items[pid])
      .map((pid) => ({ id: pid, label: label(lib.taxonomy.problems, pid), ...lib.templates.problems.items[pid] })),
    disclaimer: lib.templates.problems.disclaimer,
  };
}
