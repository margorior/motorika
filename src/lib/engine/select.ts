import { createRng, hashSeed } from "../worksheets/rng.ts";
import type { Library, LibExercise, PhaseId, PlaceId, SettingId } from "../library/types.ts";
import { traitExclusion, traitFactor, type TraitId } from "./profile.ts";

// Bewertung und Auswahl von Übungen – deterministisch über einen Seed.

export type Criteria = {
  age: number;
  problems: string[];
  /** Hauptproblem (doppelt gewichtet) */
  mainProblem?: string | null;
  /** Förderziele (Domänen), wichtigste zuerst */
  domains: string[];
  place: PlaceId | null;
  setting: SettingId;
  noMaterial: boolean;
  /** verfügbares Material; null = alles verfügbar */
  available?: string[] | null;
  /** Besonderheiten des Kindes (harte Ausschlüsse + Gewichtung) */
  traits?: TraitId[];
  /** Ziel-Schwierigkeit 1–3 (z. B. 1,5) */
  difficulty?: number | null;
  /** "calm" bevorzugt ruhige, "active" bewegte Übungen */
  energy: "calm" | "normal" | "active";
  /** ausgeschlossene Übungen (z. B. beim Ersetzen) – harter Filter */
  exclude: string[];
  /** kürzlich verwendete Übungen – werden nur abgewertet */
  avoid?: string[];
  seed: number;
};

/** Zielgewichte je Domäne aus Problemen (taxonomy) und gewählten Domänen. */
export function targetWeights(
  lib: Library,
  problems: string[],
  domains: string[],
  mainProblem: string | null = null,
): Record<string, number> {
  const w: Record<string, number> = {};
  for (const pid of problems) {
    const p = lib.taxonomy.problems.find((x) => x.id === pid);
    if (!p) continue;
    const factor = pid === mainProblem ? 2 : 1;
    for (const [d, weight] of Object.entries(p.domains)) w[d] = (w[d] ?? 0) + weight * factor;
  }
  // gewählte Ziele: wichtigstes am stärksten
  domains.forEach((d, i) => {
    w[d] = (w[d] ?? 0) + Math.max(2, 6 - i * 1.5);
  });
  return w;
}

/** Hauptdomäne einer Übung (höchstes Gewicht, bei Gleichstand die erste). */
export function mainDomain(ex: LibExercise): string {
  let best = "";
  let bestW = -1;
  for (const [d, w] of Object.entries(ex.domains)) {
    if (w > bestW) {
      best = d;
      bestW = w;
    }
  }
  return best;
}

export function fitsAge(ex: LibExercise, age: number): boolean {
  return ex.ageMin <= age && age <= ex.ageMax;
}

function fitsSetting(ex: LibExercise, setting: SettingId): boolean {
  if (setting === "partner") return ex.settings.includes("partner") || ex.settings.includes("gruppe");
  return ex.settings.includes(setting);
}

/** Fehlendes Material einer Übung gegenüber dem verfügbaren. */
export function missingMaterial(ex: LibExercise, available: string[] | null | undefined): string[] {
  if (!available) return [];
  return ex.material.filter((m) => m !== "ohne" && !available.includes(m));
}

export type Relaxation = "place" | "material" | "phase" | "setting";

/** Mobiliar, das bei „ohne Material“ vorausgesetzt wird. */
export const FURNITURE = new Set(["tisch", "stuhl"]);
/** Alltagsmaterial, das beim Lockern von „ohne Material“ zuerst zugelassen wird. */
const EVERYDAY = new Set(["ohne", "kissen", "papier", "stifte", "decke", "stuhl", "tisch", "kuscheltier", "becher", "loeffel", "zeitung", "klebeband"]);
/** Mindestrelevanz einer Übung für die Ziele (Summe Zielgewicht × Übungsgewicht). */
const RELEVANT = 4;

export type Scored = { ex: LibExercise; score: number };

/**
 * Bewertet Übungen. Alter und Besonderheiten sind strikte Filter; Ort,
 * Material und Phase werden nur gelockert, wenn sonst zu wenige Übungen
 * übrig bleiben (relaxed wird gemeldet).
 */
export function rankExercises(
  lib: Library,
  c: Criteria,
  opts: { phase?: PhaseId; need?: number; salt?: string } = {},
): { ranked: Scored[]; relaxed: Relaxation[] } {
  const weights = targetWeights(lib, c.problems, c.domains, c.mainProblem ?? null);
  const hasTargets = Object.keys(weights).length > 0;
  const rng = createRng(hashSeed(c.seed, opts.salt ?? "rank", opts.phase ?? "all"));
  const need = opts.need ?? 1;
  const relaxed: Relaxation[] = [];
  const traits = c.traits ?? [];

  const safe = lib.exercises.filter((e) => fitsAge(e, c.age) && !traitExclusion(e, traits));
  let base = safe.filter((e) => fitsSetting(e, c.setting));
  if (base.length < need) {
    base = safe;
    relaxed.push("setting");
  }
  const byPhase = (list: LibExercise[]) => (opts.phase ? list.filter((e) => e.phases.includes(opts.phase!)) : list);
  const byPlace = (list: LibExercise[]) => (c.place ? list.filter((e) => e.places.includes(c.place!)) : list);
  // „Ohne Material“: Tisch und Stuhl zählen als Mobiliar, nicht als Material
  const byMaterial = (list: LibExercise[], tolerance = 0) =>
    list.filter((e) => {
      if (c.noMaterial) return e.material.every((m) => m === "ohne" || FURNITURE.has(m));
      return missingMaterial(e, c.available).length <= tolerance;
    });
  const notExcluded = (list: LibExercise[]) => list.filter((e) => !c.exclude.includes(e.id));
  // Passt die Übung inhaltlich (Überschneidung mit den Zielen)?
  const relevance = (e: LibExercise) => Object.entries(e.domains).reduce((s, [d, w]) => s + (weights[d] ?? 0) * w, 0);
  const checkRelevance = hasTargets && opts.phase !== "einstieg" && opts.phase !== "abschluss";
  const enough = (list: LibExercise[]) =>
    list.length >= need && (!checkRelevance || list.filter((e) => relevance(e) >= RELEVANT).length >= need);
  const add = (list: LibExercise[], extra: LibExercise[], why: Relaxation) => {
    const fresh = extra.filter((e) => !list.includes(e));
    if (fresh.length && !relaxed.includes(why)) relaxed.push(why);
    return [...list, ...fresh];
  };

  let pool = notExcluded(byMaterial(byPlace(byPhase(base))));
  if (!enough(pool) && (c.noMaterial || c.available)) {
    // Material lockern: Alltagsmaterial bzw. ein fehlendes Teil zulassen
    const extra = notExcluded(byPlace(byPhase(base))).filter((e) =>
      c.noMaterial ? e.material.every((m) => EVERYDAY.has(m)) : missingMaterial(e, c.available).length <= 1,
    );
    pool = add(pool, extra, "material");
  }
  if (!enough(pool) && c.place) {
    pool = add(pool, notExcluded(byMaterial(byPhase(base), 1)), "place");
  }
  if (pool.length < need && opts.phase) {
    // passende Übungen anderer Phasen (für Abschluss nur ruhige)
    const other = notExcluded(byMaterial(base, 1)).filter((e) => (opts.phase === "abschluss" ? e.intensity === 1 : true));
    pool = [...pool, ...other.filter((e) => !pool.includes(e))];
    relaxed.push("phase");
  }
  if (pool.length < need && opts.phase === "abschluss") {
    // Abschluss bleibt ruhig: lieber Material/Sozialform lockern als die Intensität
    const calm = notExcluded(safe).filter((e) => e.intensity === 1 && !pool.includes(e));
    pool = [...pool, ...calm];
    if (calm.length) relaxed.push("material");
  }
  if (pool.length < need) {
    pool = [...pool, ...notExcluded(base).filter((e) => !pool.includes(e))];
  }

  const ranked = pool.map((ex) => {
    let score = hasTargets ? 0.5 : 1;
    for (const [d, w] of Object.entries(ex.domains)) score += (weights[d] ?? 0) * w;
    if (c.energy === "calm") score *= ex.intensity === 1 ? 1.35 : ex.intensity === 3 ? 0.55 : 1;
    if (c.energy === "active") score *= ex.intensity === 3 ? 1.35 : ex.intensity === 1 ? 0.6 : 1;
    if (c.difficulty) {
      const dist = Math.abs(ex.difficulty - c.difficulty);
      score *= dist < 0.6 ? 1.2 : dist < 1.1 ? 1 : 0.7;
    }
    score *= traitFactor(ex, traits);
    if (c.setting === "gruppe" && ex.settings.includes("gruppe")) score *= 1.05;
    if (c.problems.some((p) => ex.adaptations[p])) score *= 1.1;
    if (c.mainProblem && ex.adaptations[c.mainProblem]) score *= 1.1;
    if (missingMaterial(ex, c.available).length) score *= 0.6;
    if (c.exclude.includes(ex.id)) score *= 0.2;
    if (c.avoid?.includes(ex.id)) score *= 0.4;
    // Variante: ±20 % Streuung über den Seed
    score *= 0.8 + rng.next() * 0.4;
    return { ex, score };
  });
  ranked.sort((a, b) => b.score - a.score || a.ex.id.localeCompare(b.ex.id));
  return { ranked, relaxed };
}

/**
 * Wählt n Übungen mit Vielfalt: nicht zweimal hintereinander dieselbe
 * Hauptdomäne (wenn Alternativen vorhanden) und keine Dubletten.
 */
export function pickDiverse(ranked: Scored[], n: number, taken: Set<string>): LibExercise[] {
  const out: LibExercise[] = [];
  const pool = ranked.filter((s) => !taken.has(s.ex.id));
  while (out.length < n && pool.length) {
    const prev = out.length ? mainDomain(out[out.length - 1]) : null;
    let idx = pool.findIndex((s) => mainDomain(s.ex) !== prev);
    if (idx < 0) idx = 0;
    const [chosen] = pool.splice(idx, 1);
    out.push(chosen.ex);
    taken.add(chosen.ex.id);
  }
  return out;
}
