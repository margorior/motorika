// Prüft die deterministische Engine mit vielen zufälligen Kinderprofilen.
// Aufruf: npm run check-engine  (node --experimental-strip-types scripts/check-engine.mjs)
// Voraussetzung: src/generated/library.{de,fr}.json (npm run build:library).

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const engine = await import(new URL("../src/lib/engine/index.ts", import.meta.url).href);
const {
  composeSession,
  replaceItem,
  addItem,
  recommendExercises,
  findActivities,
  composeReport,
  paramsFromProfile,
  suggestDomains,
  traitExclusion,
  materialsForPlace,
  MATERIAL_GROUPS,
  TRAITS,
  EMPTY_PROFILE,
} = engine;

const libs = {
  de: JSON.parse(readFileSync(join(root, "src/generated/library.de.json"), "utf8")),
  fr: JSON.parse(readFileSync(join(root, "src/generated/library.fr.json"), "utf8")),
};

const RUNS = Number(process.argv[2] ?? 600);
let seedState = 20261130;
const rand = () => {
  seedState = (seedState * 1664525 + 1013904223) >>> 0;
  return seedState / 4294967296;
};
const int = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (list) => list[Math.floor(rand() * list.length)];
const sample = (list, n) => [...list].sort(() => rand() - 0.5).slice(0, n);

const errors = [];
const fail = (ctx, msg) => {
  if (errors.length < 60) errors.push(`${ctx}: ${msg}`);
};

const ALL_MATERIALS = [...MATERIAL_GROUPS.gross, ...MATERIAL_GROUPS.klein, ...MATERIAL_GROUPS.tisch];
const PLACEHOLDER = /\{[a-z_]+\}/i;

function checkStrings(ctx, value, path = "") {
  if (typeof value === "string") {
    if (!value.trim()) fail(ctx, `leerer Text bei ${path}`);
    if (PLACEHOLDER.test(value)) fail(ctx, `Platzhalter in ${path}: ${value.slice(0, 60)}`);
    if (/\bundefined\b|\bnull\b|NaN|\[object Object\]/.test(value)) fail(ctx, `ungültiger Text in ${path}: ${value.slice(0, 60)}`);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => checkStrings(ctx, v, `${path}[${i}]`));
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      // Parameter-Kopie und Kürzel (darf leer sein) nicht prüfen
      if (k === "params" || k === "kind" || k === "illustration") continue;
      if (v === null) continue;
      checkStrings(ctx, v, path ? `${path}.${k}` : k);
    }
  }
}

function randomProfile(lib) {
  const problems = sample(
    lib.taxonomy.problems.map((p) => p.id),
    int(0, 3),
  );
  const mainProblem = problems.length ? pick(problems) : null;
  const suggested = suggestDomains(lib, problems, mainProblem).map((s) => s.domain);
  const domainPool = suggested.length ? suggested.slice(0, 5) : lib.taxonomy.domains.map((d) => d.id);
  const goals = sample(domainPool, int(problems.length ? 1 : 0, 3)).map((domain) => ({
    domain,
    level: pick(["deutlich_unter", "etwas_unter", "altersgemaess"]),
  }));
  const place = pick(["turnhalle", "klassenzimmer", "zuhause", "draussen"]);
  const materialMode = int(0, 3);
  const setting = pick(["einzel", "einzel", "partner", "gruppe"]);
  return {
    ...EMPTY_PROFILE,
    kuerzel: pick(["", "K.M.", "L"]),
    ageYears: int(3, 12),
    ageMonths: rand() < 0.3 ? int(0, 11) : null,
    problems,
    mainProblem,
    goals,
    traits: sample(TRAITS, int(0, 3)),
    themeId: rand() < 0.5 ? null : pick(lib.templates.themes).id,
    duration: pick([30, 45, 60, 30, 45, 60, 35, 50]),
    setting,
    groupSize: setting === "gruppe" ? int(3, 8) : setting === "partner" ? 2 : 1,
    place,
    materials: materialMode === 0 ? [] : materialMode === 1 ? materialsForPlace(place) : sample(ALL_MATERIALS, int(3, 25)),
    onlyNoMaterial: materialMode === 3 && rand() < 0.6,
  };
}

function checkExercises(ctx, list, p, lib) {
  for (const ex of list) {
    if (ex.ageMin > p.age || ex.ageMax < p.age) fail(ctx, `Alter verletzt: ${ex.id} (${ex.ageMin}–${ex.ageMax}) für ${p.age}`);
    const why = traitExclusion(ex, p.traits);
    if (why) fail(ctx, `Besonderheit „${why}“ verletzt: ${ex.id}`);
  }
  void lib;
}

let sessions = 0;
for (let run = 0; run < RUNS; run++) {
  const lang = run % 2 ? "fr" : "de";
  const lib = libs[lang];
  const profile = randomProfile(lib);
  const p = paramsFromProfile(profile, {
    seed: int(1, 1e6),
    energy: pick(["normal", "normal", "calm", "active"]),
  });
  const ctx = `#${run} ${lang} ${p.age}J ${p.duration}min ${p.setting} ${p.place} [${p.problems.join(",")}] {${p.traits.join(",")}}${p.noMaterial ? " ohneMat" : ""}`;
  const byId = (id) => lib.exercises.find((e) => e.id === id);

  let s;
  try {
    s = composeSession(lib, p);
  } catch (e) {
    fail(ctx, `Fehler: ${e.stack ?? e}`);
    continue;
  }
  sessions++;

  // Phasen nicht leer, Zeiten stimmig
  for (const ph of s.phases) {
    if (!ph.items.length) fail(ctx, `Phase ${ph.id} leer`);
    const sum = ph.items.reduce((a, it) => a + it.minutes, 0) + (ph.ritual ? 2 : 0);
    if (sum !== ph.minutes) fail(ctx, `Phase ${ph.id}: Summe ${sum} ≠ ${ph.minutes}`);
    for (const it of ph.items) if (!(it.minutes >= 2)) fail(ctx, `${it.exerciseId}: ${it.minutes} min`);
  }
  if (s.phases.map((ph) => ph.id).join() !== "einstieg,hauptteil,abschluss") fail(ctx, "Phasenfolge");
  if (Math.abs(s.totalMinutes - p.duration) > 10) fail(ctx, `Dauer ${s.totalMinutes} statt ${p.duration}`);
  const main = s.phases[1].items.length;
  if (main < 2 || main > 4) fail(ctx, `Hauptteil mit ${main} Übungen`);
  if (!s.phases[0].ritual || !s.phases[2].ritual) fail(ctx, "Ritual fehlt");
  const coolEx = byId(s.phases[2].items[0]?.exerciseId);
  if (coolEx && coolEx.intensity !== 1) fail(ctx, `Abschluss nicht ruhig: ${coolEx.id} (Intensität ${coolEx.intensity})`);

  // Dubletten, Alter, Besonderheiten
  const ids = s.phases.flatMap((ph) => ph.items.map((it) => it.exerciseId));
  if (new Set(ids).size !== ids.length) fail(ctx, `Dubletten: ${ids.join(",")}`);
  checkExercises(ctx, ids.map(byId), p, lib);
  checkExercises(ctx, s.homework.items.map((h) => byId(h.exerciseId)), p, lib);
  if (!s.homework.items.length) fail(ctx, "keine Hausaufgabe");
  if (s.goals.length < 1 || s.goals.length > 3) fail(ctx, `${s.goals.length} Ziele`);
  if (p.noMaterial && !s.relaxed.includes("material")) {
    for (const id of ids) {
      if (!byId(id).material.every((m) => m === "ohne" || m === "tisch" || m === "stuhl")) fail(ctx, `Material trotz „ohne Material“: ${id}`);
    }
  }
  if (p.setting === "einzel" && !s.relaxed.includes("setting")) {
    for (const id of ids) if (!byId(id).settings.includes("einzel")) fail(ctx, `nicht einzeln möglich: ${id}`);
  }
  checkStrings(ctx, s);

  // Determinismus
  const again = composeSession(lib, p);
  if (JSON.stringify(again) !== JSON.stringify(s)) fail(ctx, "nicht deterministisch");

  // Ersetzen und Hinzufügen
  const slot = pick(s.phases.flatMap((ph) => ph.items.map((it) => it.slot)));
  const r = replaceItem(lib, s, slot);
  const rIds = r.phases.flatMap((ph) => ph.items.map((it) => it.exerciseId));
  if (new Set(rIds).size !== rIds.length) fail(ctx, "Dubletten nach Ersetzen");
  checkExercises(ctx, rIds.map(byId), r.params, lib);
  const recs = recommendExercises(lib, p, 10);
  if (recs.length < 4) fail(ctx, `nur ${recs.length} Empfehlungen`);
  checkExercises(
    ctx,
    recs.map((x) => x.exercise),
    p,
    lib,
  );
  for (const rec of recs) if (!rec.targets.length) fail(ctx, `Empfehlung ohne Ziel: ${rec.exercise.id}`);
  const extra = recs.find((x) => !ids.includes(x.exercise.id));
  if (extra) {
    const a = addItem(lib, s, extra.exercise.id);
    if (a.phases[1].items.length !== main + 1) fail(ctx, "Hinzufügen fehlgeschlagen");
    if (Math.abs(a.totalMinutes - s.totalMinutes) > 3) fail(ctx, `Dauer nach Hinzufügen ${a.totalMinutes}`);
  }

  // Aktivitäten-Suche
  if (run % 3 === 0) {
    const act = findActivities(lib, p);
    checkExercises(
      ctx,
      [...act.activities, ...act.games].map((x) => x.exercise),
      p,
      lib,
    );
    if (!act.activities.length) fail(ctx, "keine Aktivitäten");
    checkStrings(ctx, { problems: act.problems, disclaimer: act.disclaimer });
  }

  // Bericht
  if (run % 2 === 0) {
    const domains = (p.domains.length ? p.domains : sample(lib.taxonomy.domains.map((d) => d.id), 2)).filter(
      (d) => lib.templates.domains[d],
    );
    const report = composeReport(
      lib,
      {
        kind: profile.kuerzel,
        audience: pick(["team", "eltern"]),
        seed: int(1, 1e6),
        entries: domains.map((domain) => ({
          domain,
          level: pick(["erreicht", "teilweise", "noch_nicht"]),
          evolution: pick([null, "verbessert", "stabil", "rueckschritt"]),
          note: pick(["", "Gute Mitarbeit"]),
        })),
      },
      { recommendations: lang === "fr" ? "Recommandations" : "Empfehlungen" },
    );
    if (domains.length && !report.text.trim()) fail(ctx, "Bericht leer");
    checkStrings(ctx, report.sections);
  }
}

if (errors.length) {
  console.error(`check-engine: ${errors.length} Fehler (von ${sessions} Stunden)`);
  for (const e of errors) console.error(" -", e);
  process.exit(1);
}
console.log(`check-engine: ${sessions} zufällige Profile (DE/FR, 3–12 Jahre) geprüft – alles in Ordnung.`);
