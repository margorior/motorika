#!/usr/bin/env node
// Erzeugt supabase/seed.sql aus src/data/exercises.json.
// Aufruf: node scripts/generate-seed.mjs
// Die JSON-Datei ist die einzige Quelle für den Übungskatalog: Sie dient der
// App als Fallback (ohne Datenbank) und wird hiermit in die Datenbank gespielt.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "src/data/exercises.json");
const target = resolve(root, "supabase/seed.sql");

const AGE_GROUPS = ["3-4", "5-6", "7-8"];
const FOCUS_AREAS = ["balance", "stifthaltung", "kraft", "aufmerksamkeit"];
const CATEGORIES = ["bewegungsspiele", "feinmotorik", "grobmotorik", "konzentration", "entspannung"];

/** SQL-String-Literal mit verdoppelten Apostrophen. */
function str(value) {
  if (value === null || value === undefined) return "null";
  return `'${String(value).replace(/'/g, "''")}'`;
}

/** text[]-Literal. */
function arr(values) {
  if (!Array.isArray(values) || values.length === 0) return "'{}'::text[]";
  return `array[${values.map(str).join(", ")}]::text[]`;
}

function fail(msg) {
  console.error(`Fehler: ${msg}`);
  process.exit(1);
}

const exercises = JSON.parse(readFileSync(source, "utf8"));
if (!Array.isArray(exercises)) fail("exercises.json muss ein Array sein.");

const slugs = new Set();
for (const ex of exercises) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(ex.slug)) fail(`Ungültiger Slug: ${ex.slug}`);
  if (slugs.has(ex.slug)) fail(`Doppelter Slug: ${ex.slug}`);
  slugs.add(ex.slug);
  if (!CATEGORIES.includes(ex.category)) fail(`Unbekannte Kategorie bei ${ex.slug}: ${ex.category}`);
  for (const a of ex.age_groups) if (!AGE_GROUPS.includes(a)) fail(`Unbekannte Altersgruppe bei ${ex.slug}: ${a}`);
  for (const f of ex.focus_areas) if (!FOCUS_AREAS.includes(f)) fail(`Unbekannter Förderbereich bei ${ex.slug}: ${f}`);
  if (!Number.isInteger(ex.duration_min)) fail(`duration_min muss eine Ganzzahl sein (${ex.slug}).`);
}

const columns = [
  "slug",
  "title",
  "summary",
  "category",
  "age_groups",
  "focus_areas",
  "material",
  "steps",
  "variations",
  "duration_min",
  "lang",
  "published",
];

const rows = exercises.map((ex) => {
  const values = [
    str(ex.slug),
    str(ex.title),
    str(ex.summary),
    str(ex.category),
    arr(ex.age_groups),
    arr(ex.focus_areas),
    arr(ex.material),
    arr(ex.steps),
    arr(ex.variations),
    String(ex.duration_min),
    str(ex.lang ?? "de"),
    ex.published === false ? "false" : "true",
  ];
  return `  (\n    ${values.join(",\n    ")}\n  )`;
});

const updates = columns
  .filter((c) => c !== "slug")
  .map((c) => `  ${c} = excluded.${c}`)
  .join(",\n");

const sql = `-- ---------------------------------------------------------------------------
-- Motorika – Seed für den öffentlichen Übungskatalog (public.exercises)
--
-- AUTOMATISCH GENERIERT aus src/data/exercises.json – nicht von Hand bearbeiten.
-- Neu erzeugen mit:  node scripts/generate-seed.mjs
--
-- Voraussetzung: supabase/migrations/0001_init.sql wurde ausgeführt.
-- Idempotent: bestehende Einträge werden anhand des Slugs aktualisiert.
-- Anzahl Übungen: ${exercises.length}
-- ---------------------------------------------------------------------------

insert into public.exercises (${columns.join(", ")})
values
${rows.join(",\n")}
on conflict (slug) do update set
${updates};
`;

writeFileSync(target, sql, "utf8");
console.log(`supabase/seed.sql geschrieben (${exercises.length} Übungen).`);
