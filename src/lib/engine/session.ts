import { createRng, hashSeed } from "../worksheets/rng.ts";
import type {
  Labeled,
  Lang,
  Library,
  LibExercise,
  PhaseId,
  PlaceId,
  Ritual,
  SettingId,
  Theme,
} from "../library/types.ts";
import { mainDomain, missingMaterial, pickDiverse, rankExercises, targetWeights, type Criteria, type Relaxation } from "./select.ts";
import { materialsForPlace, profileAge, targetDifficulty, type ChildProfile, type GoalLevel, type TraitId } from "./profile.ts";
import { ageBandId, clamp, fill } from "./text.ts";

// Stellt eine vollständige Förderstunde aus der Bibliothek zusammen.

export type SessionParams = {
  age: number;
  /** Zieldauer in Minuten (20–90) */
  duration: number;
  setting: SettingId;
  groupSize: number;
  place: PlaceId | null;
  noMaterial: boolean;
  problems: string[];
  mainProblem: string | null;
  /** Förderziele, wichtigstes zuerst */
  domains: string[];
  /** Stand je Förderziel (verschiebt die Zielvorschläge eine Altersstufe nach unten) */
  goalLevels: Record<string, GoalLevel>;
  traits: TraitId[];
  /** verfügbares Material; null = alles */
  available: string[] | null;
  /** Ziel-Schwierigkeit 1–3; null = egal */
  difficulty: number | null;
  /** null = passendes Thema automatisch wählen */
  themeId: string | null;
  seed: number;
  energy: "calm" | "normal" | "active";
  /** hart ausgeschlossene Übungen */
  exclude: string[];
  /** kürzlich verwendete Übungen (abgewertet) */
  avoid: string[];
  /** Kürzel für den Elternbrief (optional, nie ein Name) */
  kind: string;
};

export type SessionItem = {
  slot: string;
  phase: PhaseId;
  exerciseId: string;
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  stationName: string | null;
  steps: string[];
  material: Labeled[];
  /** Material, das laut Profil nicht vorhanden ist */
  missing: Labeled[];
  easier: string;
  harder: string;
  groupVariant: string | null;
  observe: string[];
  why: string;
  safety: string | null;
  adaptations: { problem: string; text: string }[];
  illustration: LibExercise["illustration"];
  intensity: number;
  domains: string[];
};

export type SessionPhase = {
  id: PhaseId;
  label: string;
  minutes: number;
  ritual: { title: string; text: string } | null;
  /** Überleitung bzw. Abschlussgeschichte */
  note: string | null;
  items: SessionItem[];
};

export type Session = {
  version: 1;
  lang: Lang;
  params: SessionParams;
  title: string;
  themeId: string;
  themeName: string;
  intro: string;
  goals: string[];
  focusDomains: Labeled[];
  problems: Labeled[];
  phases: SessionPhase[];
  totalMinutes: number;
  material: Labeled[];
  adaptations: { problem: string; exercise: string; text: string }[];
  safety: string[];
  observe: string[];
  homework: { items: { exerciseId: string; slug: string; title: string; text: string }[]; letter: string };
  relaxed: Relaxation[];
};

export const DEFAULT_PARAMS: SessionParams = {
  age: 6,
  duration: 45,
  setting: "einzel",
  groupSize: 4,
  place: null,
  noMaterial: false,
  problems: [],
  mainProblem: null,
  domains: [],
  goalLevels: {},
  traits: [],
  available: null,
  difficulty: null,
  themeId: null,
  seed: 1,
  energy: "normal",
  exclude: [],
  avoid: [],
  kind: "",
};

const RITUAL_MIN = 2;

export function label(list: Labeled[], id: string): string {
  return list.find((x) => x.id === id)?.label ?? id;
}

/** Übersetzt ein Kinderprofil in Parameter für Auswahl und Stunde. */
export function paramsFromProfile(profile: ChildProfile, extra: Partial<SessionParams> = {}): SessionParams {
  const goalLevels: Record<string, GoalLevel> = {};
  for (const g of profile.goals) goalLevels[g.domain] = g.level;
  return {
    ...DEFAULT_PARAMS,
    age: profileAge(profile),
    duration: profile.duration,
    setting: profile.setting,
    groupSize: profile.groupSize,
    place: profile.place,
    noMaterial: profile.onlyNoMaterial,
    problems: profile.problems,
    mainProblem: profile.mainProblem,
    domains: profile.goals.map((g) => g.domain),
    goalLevels,
    traits: profile.traits,
    available: profile.onlyNoMaterial ? [] : profile.materials.length ? profile.materials : materialsForPlace(profile.place),
    difficulty: profile.goals.length ? targetDifficulty(profile.goals, profile.traits) : null,
    themeId: profile.themeId,
    kind: profile.kuerzel,
    ...extra,
  };
}

export function criteriaOf(p: SessionParams): Criteria {
  return {
    age: p.age,
    problems: p.problems,
    mainProblem: p.mainProblem,
    domains: p.domains,
    place: p.place,
    setting: p.setting,
    noMaterial: p.noMaterial,
    available: p.available,
    traits: p.traits,
    difficulty: p.difficulty,
    energy: p.energy,
    exclude: p.exclude,
    avoid: p.avoid,
    seed: p.seed,
  };
}

/** Probleme, deren Anpassungen angezeigt werden (plus Autismus-Anpassungen bei „vorhersehbar“). */
function adaptationKeys(p: SessionParams): string[] {
  const keys = [...p.problems];
  if (p.traits.includes("vorhersehbar") && !keys.includes("autismus")) keys.push("autismus");
  return keys;
}

export function themesForAge(lib: Library, age: number): Theme[] {
  const fit = lib.templates.themes.filter((t) => t.ageMin <= age && age <= t.ageMax);
  return fit.length ? fit : lib.templates.themes;
}

export function pickTheme(lib: Library, themeId: string | null, age: number, seed: number): Theme {
  const chosen = themeId ? lib.templates.themes.find((t) => t.id === themeId) : undefined;
  if (chosen) return chosen;
  return createRng(hashSeed(seed, "theme")).pick(themesForAge(lib, age));
}

function pickRitual(list: Ritual[], age: number, seed: number, salt: string, fixed: boolean): Ritual | null {
  const fit = list.filter((r) => r.ageMin <= age && age <= r.ageMax);
  const pool = fit.length ? fit : list;
  if (!pool.length) return null;
  // „vorhersehbar“: immer dasselbe Ritual
  return fixed ? pool[0] : createRng(hashSeed(seed, salt)).pick(pool);
}

/** Verteilt `total` Minuten proportional auf Übungen (mind. `min` je Übung). */
function distribute(durations: number[], total: number, min: number): number[] {
  if (!durations.length) return [];
  const base = durations.reduce((s, d) => s + d, 0) || 1;
  const raw = durations.map((d) => Math.max(min, (d / base) * total));
  const scale = total / raw.reduce((s, x) => s + x, 0);
  const scaled = raw.map((x) => x * scale);
  const floors = scaled.map((x) => Math.max(min, Math.floor(x)));
  let rest = total - floors.reduce((s, x) => s + x, 0);
  const order = scaled.map((x, i) => ({ i, frac: x - Math.floor(x) })).sort((a, b) => b.frac - a.frac);
  for (let k = 0; rest > 0; k = (k + 1) % order.length, rest--) floors[order[k].i]++;
  for (let k = order.length - 1; rest < 0 && k >= 0; k--) {
    while (rest < 0 && floors[order[k].i] > min) {
      floors[order[k].i]--;
      rest++;
    }
  }
  return floors;
}

export function toItem(
  lib: Library,
  ex: LibExercise,
  phase: PhaseId,
  slot: string,
  minutes: number,
  stationName: string | null,
  p: SessionParams,
): SessionItem {
  const materials = ex.material.filter((m) => m !== "ohne").map((m) => ({ id: m, label: label(lib.taxonomy.materials, m) }));
  return {
    slot,
    phase,
    exerciseId: ex.id,
    slug: ex.slug,
    title: ex.title,
    summary: ex.summary,
    minutes,
    stationName,
    steps: ex.steps,
    material: materials,
    missing: missingMaterial(ex, p.available).map((m) => ({ id: m, label: label(lib.taxonomy.materials, m) })),
    easier: ex.easier,
    harder: ex.harder,
    groupVariant: p.setting === "einzel" ? null : ex.groupVariant,
    observe: ex.observe,
    why: ex.why,
    safety: ex.safety,
    adaptations: adaptationKeys(p)
      .filter((pid) => ex.adaptations[pid])
      .map((pid) => ({ problem: label(lib.taxonomy.problems, pid), text: ex.adaptations[pid] })),
    illustration: ex.illustration,
    intensity: ex.intensity,
    domains: Object.entries(ex.domains)
      .sort((a, b) => b[1] - a[1])
      .map(([d]) => label(lib.taxonomy.domains, d)),
  };
}

function exById(lib: Library, id: string): LibExercise | undefined {
  return lib.exercises.find((e) => e.id === id);
}

/** Gesamtmaterial, Anpassungen und Sicherheit aus den Phasen ableiten. */
function summarize(lib: Library, phases: SessionPhase[], generalSafety: string | null) {
  const items = phases.flatMap((ph) => ph.items);
  const matIds = [...new Set(items.flatMap((it) => it.material.map((m) => m.id)))];
  const material = matIds.length
    ? matIds.map((id) => ({ id, label: label(lib.taxonomy.materials, id) }))
    : [{ id: "ohne", label: label(lib.taxonomy.materials, "ohne") }];
  const adaptations = items.flatMap((it) => it.adaptations.map((a) => ({ problem: a.problem, exercise: it.title, text: a.text })));
  const safety = [...new Set(items.map((it) => it.safety).filter((s): s is string => Boolean(s)))];
  if (generalSafety) safety.push(generalSafety);
  const totalMinutes = phases.reduce((s, ph) => s + ph.minutes, 0);
  return { material, adaptations, safety, totalMinutes };
}

function phaseMinutes(ph: Omit<SessionPhase, "minutes">): number {
  return (ph.ritual ? RITUAL_MIN : 0) + ph.items.reduce((s, it) => s + it.minutes, 0);
}

export function composeSession(lib: Library, input: Partial<SessionParams>): Session {
  const p: SessionParams = { ...DEFAULT_PARAMS, ...input };
  p.age = clamp(Math.round(p.age), 3, 12);
  p.duration = clamp(Math.round(p.duration), 20, 90);
  const rng = createRng(hashSeed(p.seed, "session"));
  const c = criteriaOf(p);
  const relaxed = new Set<Relaxation>();
  const taken = new Set<string>();
  const traits = p.traits;
  const predictable = traits.includes("vorhersehbar");

  // Zeitbudget: Einstieg ≈ 20 %, Hauptteil ≈ 60 %, Abschluss ≈ 20 %
  const eBudget = Math.max(5, Math.round(p.duration * 0.2));
  const aBudget = Math.max(5, Math.round(p.duration * 0.2));
  const hBudget = p.duration - eBudget - aBudget;
  const eCount = traits.includes("unruhig") ? (eBudget - RITUAL_MIN >= 6 ? 2 : 1) : eBudget - RITUAL_MIN >= 12 ? 2 : 1;
  const perItem = predictable ? 12 : traits.includes("ermuedet") ? 7 : 9;
  const hCount = clamp(Math.round(hBudget / perItem), 2, predictable ? 3 : 4);

  const pick = (phase: PhaseId, n: number, extra: Partial<Criteria> = {}) => {
    const { ranked, relaxed: r } = rankExercises(
      lib,
      { ...c, ...extra, exclude: [...c.exclude, ...taken] },
      { phase, need: n, salt: phase },
    );
    r.forEach((x) => relaxed.add(x));
    return pickDiverse(ranked, n, taken);
  };

  // Hauptteil zuerst (wichtigste Auswahl), dann Einstieg und ruhiger Abschluss
  const main = pick("hauptteil", hCount);
  const warmEnergy = traits.includes("ermuedet") || traits.includes("geraeusch") ? "normal" : p.energy === "calm" ? "normal" : "active";
  const warm = pick("einstieg", eCount, { energy: warmEnergy });
  const cool = pick("abschluss", 1, { energy: "calm" });

  const theme = pickTheme(lib, p.themeId, p.age, p.seed);
  const stations = rng.shuffle(theme.stationNames);

  const mkPhase = (id: PhaseId, list: LibExercise[], budget: number, ritual: Ritual | null, note: string | null): SessionPhase => {
    const available = budget - (ritual ? RITUAL_MIN : 0);
    const mins = distribute(
      list.map((e) => e.durationMin),
      available,
      id === "hauptteil" ? 3 : 2,
    );
    const ph = {
      id,
      label: label(lib.taxonomy.phases, id),
      ritual: ritual ? { title: ritual.title, text: ritual.text } : null,
      note,
      items: list.map((ex, i) =>
        toItem(lib, ex, id, `${id}-${i}`, mins[i], id === "hauptteil" ? (stations[i % stations.length] ?? null) : null, p),
      ),
    };
    return { ...ph, minutes: phaseMinutes(ph) };
  };

  const phrases = lib.templates.phrases;
  const phases: SessionPhase[] = [
    mkPhase("einstieg", warm, eBudget, pickRitual(lib.templates.rituals.greeting, p.age, p.seed, "greet", predictable), null),
    mkPhase(
      "hauptteil",
      main,
      hBudget,
      null,
      phrases.transitions.length ? createRng(hashSeed(p.seed, "tr")).pick(phrases.transitions) : null,
    ),
    mkPhase(
      "abschluss",
      cool,
      aBudget,
      pickRitual(lib.templates.rituals.reflection, p.age, p.seed, "refl", predictable),
      createRng(hashSeed(p.seed, "close")).pick(theme.closing),
    ),
  ];

  // Ziele: gewählte Förderziele zuerst, dann Zielgewichte, sonst Übungen (max. 3)
  const weights = targetWeights(lib, p.problems, p.domains, p.mainProblem);
  const ranked = Object.entries(weights)
    .sort((a, b) => b[1] - a[1])
    .map(([d]) => d);
  const focus = [...new Set([...p.domains, ...ranked, ...main.map(mainDomain)])].filter((d) => lib.templates.domains[d]).slice(0, 3);
  const bands = lib.taxonomy.ageBands;
  const gRng = createRng(hashSeed(p.seed, "goals"));
  const goals = focus
    .map((d) => {
      // „deutlich unter dem Alter“: Ziele der jüngeren Altersstufe
      let band = ageBandId(p.age, bands);
      if (p.goalLevels[d] === "deutlich_unter") {
        const idx = bands.findIndex((b) => b.id === band);
        if (idx > 0) band = bands[idx - 1].id;
      }
      const list = lib.templates.domains[d].goals[band] ?? [];
      return list.length ? gRng.pick(list) : null;
    })
    .filter((g): g is string => Boolean(g));
  const observe = focus
    .flatMap((d) => gRng.shuffle(lib.templates.domains[d].observe).slice(0, focus.length > 1 ? 2 : 3))
    .slice(0, 5);

  const generalSafety = phrases.safety.length ? createRng(hashSeed(p.seed, "safety")).pick(phrases.safety) : null;
  const summary = summarize(lib, phases, generalSafety);

  return {
    version: 1,
    lang: lib.lang,
    params: p,
    title: createRng(hashSeed(p.seed, "title")).pick(theme.titles),
    themeId: theme.id,
    themeName: theme.name,
    intro: createRng(hashSeed(p.seed, "intro")).pick(theme.intro),
    goals,
    focusDomains: focus.map((d) => ({ id: d, label: label(lib.taxonomy.domains, d) })),
    problems: p.problems.map((pid) => ({ id: pid, label: label(lib.taxonomy.problems, pid) })),
    phases,
    ...summary,
    observe,
    homework: composeHomework(lib, p, phases.flatMap((ph) => ph.items.map((it) => it.exerciseId))),
    relaxed: [...relaxed],
  };
}

/** Hausaufgaben: elterngeeignete Übungen der Stunde, sonst passende für zu Hause; plus Elternbrief. */
export function composeHomework(lib: Library, p: SessionParams, sessionIds: string[]): Session["homework"] {
  const fromSession = sessionIds
    .map((id) => exById(lib, id))
    .filter((e): e is LibExercise => Boolean(e && e.parentFriendly && e.homeVersion));
  let homeEx = fromSession.slice(0, 2);
  if (homeEx.length < 3) {
    const { ranked } = rankExercises(
      lib,
      { ...criteriaOf(p), place: "zuhause", noMaterial: false, available: materialsForPlace("zuhause"), exclude: homeEx.map((e) => e.id) },
      { need: 3, salt: "home" },
    );
    const extra = ranked.map((s) => s.ex).filter((e) => e.parentFriendly && e.homeVersion && !homeEx.includes(e));
    homeEx = [...homeEx, ...extra].slice(0, 3);
  }
  const items = homeEx.map((e) => ({ exerciseId: e.id, slug: e.slug, title: e.title, text: e.homeVersion ?? e.summary }));
  const letter = fill(lib.templates.parentLetter.text, {
    kind: p.kind.trim() || (lib.lang === "fr" ? "votre enfant" : "Ihr Kind"),
    exercises: items.map((h) => `– ${h.title}${lib.lang === "fr" ? " : " : ": "}${h.text}`).join("\n"),
    therapist: "…",
  });
  return { items, letter };
}

function rebuild(lib: Library, session: Session, phases: SessionPhase[], params: SessionParams): Session {
  const general = session.safety.length ? session.safety[session.safety.length - 1] : null;
  const ids = phases.flatMap((ph) => ph.items.map((it) => it.exerciseId));
  return {
    ...session,
    params,
    phases,
    ...summarize(lib, phases, general),
    homework: composeHomework(lib, params, ids),
  };
}

/** Ersetzt eine Übung durch die nächstbeste Alternative derselben Phase. */
export function replaceItem(lib: Library, session: Session, slot: string): Session {
  const phaseIndex = session.phases.findIndex((ph) => ph.items.some((it) => it.slot === slot));
  if (phaseIndex < 0) return session;
  const phase = session.phases[phaseIndex];
  const current = phase.items.find((it) => it.slot === slot)!;
  const used = session.phases.flatMap((ph) => ph.items.map((it) => it.exerciseId));
  const p = { ...session.params, exclude: [...new Set([...session.params.exclude, current.exerciseId])] };
  const { ranked } = rankExercises(
    lib,
    { ...criteriaOf(p), energy: phase.id === "abschluss" ? "calm" : p.energy },
    { phase: phase.id, need: 1, salt: `replace-${slot}-${p.exclude.length}` },
  );
  const next = ranked.map((s) => s.ex).find((e) => !used.includes(e.id));
  if (!next) return session;
  const item = toItem(lib, next, phase.id, slot, current.minutes, current.stationName, p);
  const phases = session.phases.map((ph, i) =>
    i === phaseIndex ? { ...ph, items: ph.items.map((it) => (it.slot === slot ? item : it)) } : ph,
  );
  return rebuild(lib, session, phases, p);
}

/** Fügt eine Übung dem Hauptteil hinzu; die Zeit des Hauptteils wird neu verteilt. */
export function addItem(lib: Library, session: Session, exerciseId: string): Session {
  const ex = exById(lib, exerciseId);
  const mainIndex = session.phases.findIndex((ph) => ph.id === "hauptteil");
  if (!ex || mainIndex < 0) return session;
  if (session.phases.some((ph) => ph.items.some((it) => it.exerciseId === exerciseId))) return session;
  const main = session.phases[mainIndex];
  if (main.items.length >= 6) return session;
  const exercises = [...main.items.map((it) => exById(lib, it.exerciseId)!), ex];
  const mins = distribute(
    exercises.map((e) => e.durationMin),
    main.minutes,
    3,
  );
  const theme = lib.templates.themes.find((t) => t.id === session.themeId);
  const usedStations = new Set(main.items.map((it) => it.stationName));
  const station = theme?.stationNames.find((s) => !usedStations.has(s)) ?? null;
  const items = [
    ...main.items.map((it, i) => ({ ...it, minutes: mins[i] })),
    toItem(lib, ex, "hauptteil", `hauptteil-${exerciseId}`, mins[mins.length - 1], station, session.params),
  ];
  const phases = session.phases.map((ph, i) => (i === mainIndex ? { ...ph, items, minutes: phaseMinutes({ ...ph, items }) } : ph));
  return rebuild(lib, session, phases, session.params);
}

/** Entfernt eine Übung (mindestens eine pro Phase bleibt). */
export function removeItem(lib: Library, session: Session, slot: string): Session {
  const phaseIndex = session.phases.findIndex((ph) => ph.items.some((it) => it.slot === slot));
  if (phaseIndex < 0 || session.phases[phaseIndex].items.length <= 1) return session;
  const ph = session.phases[phaseIndex];
  const rest = ph.items.filter((it) => it.slot !== slot);
  const mins = distribute(
    rest.map((it) => exById(lib, it.exerciseId)?.durationMin ?? it.minutes),
    ph.minutes - (ph.ritual ? RITUAL_MIN : 0),
    ph.id === "hauptteil" ? 3 : 2,
  );
  const items = rest.map((it, i) => ({ ...it, minutes: mins[i] }));
  const phases = session.phases.map((x, i) => (i === phaseIndex ? { ...x, items, minutes: phaseMinutes({ ...x, items }) } : x));
  return rebuild(lib, session, phases, session.params);
}

/** Alle Übungs-IDs einer Stunde (z. B. für „kürzlich verwendet“). */
export function sessionExerciseIds(session: Session): string[] {
  return session.phases.flatMap((ph) => ph.items.map((it) => it.exerciseId));
}

// --- Empfohlene Übungen (Liste nach Relevanz) ---

export type Recommendation = {
  exercise: LibExercise;
  score: number;
  /** angesprochene Förderziele (Labels) */
  targets: string[];
  /** Probleme, für die eine Anpassung vorliegt */
  adaptedFor: string[];
  adaptations: { problem: string; text: string }[];
  missing: Labeled[];
};

export function recommendExercises(lib: Library, p: SessionParams, n = 12): Recommendation[] {
  const { ranked } = rankExercises(lib, criteriaOf(p), { need: n, salt: "recommend" });
  const weights = targetWeights(lib, p.problems, p.domains, p.mainProblem);
  const topTargets = Object.entries(weights)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([d]) => d);
  const picked = pickDiverse(ranked, n, new Set());
  const keys = adaptationKeys(p);
  return picked.map((ex) => {
    const score = ranked.find((s) => s.ex.id === ex.id)?.score ?? 0;
    const targets = Object.entries(ex.domains)
      .filter(([d]) => topTargets.includes(d) || !topTargets.length)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([d]) => label(lib.taxonomy.domains, d));
    const adaptations = keys
      .filter((pid) => ex.adaptations[pid])
      .map((pid) => ({ problem: label(lib.taxonomy.problems, pid), text: ex.adaptations[pid] }));
    return {
      exercise: ex,
      score,
      targets: targets.length ? targets : [label(lib.taxonomy.domains, mainDomain(ex))],
      adaptedFor: adaptations.map((a) => a.problem),
      adaptations,
      missing: missingMaterial(ex, p.available).map((m) => ({ id: m, label: label(lib.taxonomy.materials, m) })),
    };
  });
}
