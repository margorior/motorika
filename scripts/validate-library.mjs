// Prüft die Übungsbibliothek gegen die Spezifikation und taxonomy.json.
// Aufruf: npm run validate:library   (ohne Argumente: alle Dateien in src/data/library/exercises)
//         node scripts/validate-library.mjs <datei.json> [weitere…]
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const libDir = join(here, "..", "src", "data", "library");
const tax = JSON.parse(readFileSync(join(libDir, "taxonomy.json"), "utf8"));
const ids = (list) => new Set(list.map((x) => x.id));
const DOM = ids(tax.domains), MAT = ids(tax.materials), PLACE = ids(tax.places);
const PHASE = ids(tax.phases), SET = ids(tax.settings);
const POSE = new Set(tax.illustration.poses), MOTION = new Set(tax.illustration.motions);

const exDir = join(libDir, "exercises");
const files = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(exDir).filter((f) => f.endsWith(".json")).map((f) => join(exDir, f));

const seenIds = new Set(), seenSlugs = new Set();
let errors = 0, total = 0;
const err = (id, msg) => { errors++; console.log(`✗ ${id}: ${msg}`); };
const bi = (v) => v && typeof v.de === "string" && v.de.trim() && typeof v.fr === "string" && v.fr.trim();
const biList = (v, min, max) => v && Array.isArray(v.de) && Array.isArray(v.fr) &&
  v.de.length >= min && v.de.length <= max && v.fr.length === v.de.length &&
  v.de.every((s) => typeof s === "string" && s.trim()) && v.fr.every((s) => typeof s === "string" && s.trim());

for (const f of files) {
  let arr;
  try { arr = JSON.parse(readFileSync(f, "utf8")); } catch (e) { err(f, "kein gültiges JSON: " + e.message); continue; }
  if (!Array.isArray(arr)) { err(f, "muss ein Array sein"); continue; }
  for (const x of arr) {
    total++;
    const id = x.id ?? "(ohne id)";
    if (!/^(gm|fm|ps)-\d{3}$/.test(id)) err(id, "id-Format gm-001 / fm-001 / ps-001");
    if (seenIds.has(id)) err(id, "doppelte id"); seenIds.add(id);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.slug ?? "")) err(id, "slug ungültig");
    if (seenSlugs.has(x.slug)) err(id, "doppelter slug"); seenSlugs.add(x.slug);
    if (!bi(x.title)) err(id, "title de/fr");
    if (!bi(x.summary)) err(id, "summary de/fr");
    const d = x.domains ?? {};
    const dk = Object.keys(d);
    if (dk.length < 1 || dk.length > 4) err(id, "1–4 domains");
    if (!dk.every((k) => DOM.has(k))) err(id, "unbekannte domain: " + dk.filter((k) => !DOM.has(k)));
    if (!Object.values(d).every((w) => [1, 2, 3].includes(w))) err(id, "Gewichte 1–3");
    if (!Object.values(d).includes(3)) err(id, "mind. ein Gewicht 3");
    if (!(Number.isInteger(x.ageMin) && Number.isInteger(x.ageMax) && x.ageMin >= 3 && x.ageMax <= 12 && x.ageMin <= x.ageMax)) err(id, "ageMin/ageMax 3–12");
    if (!Array.isArray(x.phases) || !x.phases.length || !x.phases.every((p) => PHASE.has(p))) err(id, "phases");
    if (!Array.isArray(x.settings) || !x.settings.length || !x.settings.every((p) => SET.has(p))) err(id, "settings");
    if (!Array.isArray(x.places) || !x.places.length || !x.places.every((p) => PLACE.has(p))) err(id, "places");
    if (!(Number.isInteger(x.durationMin) && x.durationMin >= 2 && x.durationMin <= 20)) err(id, "durationMin 2–20");
    if (![1, 2, 3].includes(x.intensity)) err(id, "intensity 1–3");
    if (![1, 2, 3].includes(x.difficulty)) err(id, "difficulty 1–3");
    if (!Array.isArray(x.material) || !x.material.length || !x.material.every((m) => MAT.has(m))) err(id, "material: " + (x.material ?? []).filter((m) => !MAT.has(m)));
    if (!biList(x.steps, 3, 6)) err(id, "steps 3–6, de/fr gleich lang");
    if (!bi(x.easier)) err(id, "easier de/fr");
    if (!bi(x.harder)) err(id, "harder de/fr");
    if (!bi(x.groupVariant)) err(id, "groupVariant de/fr");
    if (!biList(x.observe, 2, 4)) err(id, "observe 2–4, de/fr gleich lang");
    if (!bi(x.why)) err(id, "why de/fr");
    if (typeof x.parentFriendly !== "boolean") err(id, "parentFriendly boolean");
    if (x.parentFriendly && !bi(x.homeVersion)) err(id, "homeVersion nötig bei parentFriendly");
    if (x.adaptations !== undefined) {
      const PROB = ids(tax.problems);
      if (typeof x.adaptations !== "object" || x.adaptations === null) err(id, "adaptations muss ein Objekt sein");
      else for (const [k, v] of Object.entries(x.adaptations)) {
        if (!PROB.has(k)) err(id, "adaptations: unbekanntes Problem " + k);
        if (!bi(v)) err(id, "adaptations." + k + " de/fr");
      }
    }
    if (x.safety !== undefined && x.safety !== null && !bi(x.safety)) err(id, "safety de/fr oder null");
    const il = x.illustration ?? {};
    if (!POSE.has(il.pose)) err(id, "illustration.pose: " + il.pose);
    if (!Array.isArray(il.props) || il.props.length > 3 || !il.props.every((p) => MAT.has(p) && p !== "ohne")) err(id, "illustration.props");
    if (!MOTION.has(il.motion)) err(id, "illustration.motion");
  }
}
// Vorlagen (templates.json): alle Domänen/Probleme abgedeckt, jeder Text de+fr vorhanden
if (!process.argv.slice(2).length) {
  const tpl = JSON.parse(readFileSync(join(libDir, "templates.json"), "utf8"));
  for (const d of DOM) if (!tpl.domainTemplates?.[d]) err("templates", "domainTemplates fehlt: " + d);
  for (const p of ids(tax.problems)) if (!tpl.problemDescriptions?.problems?.[p]) err("templates", "problemDescriptions fehlt: " + p);
  if (!Array.isArray(tpl.themes) || tpl.themes.length < 3) err("templates", "themes fehlen");
  const ok = (x) =>
    (typeof x === "string" && x.trim()) ||
    (Array.isArray(x) && x.length && x.every((y) => typeof y === "string" && y.trim()));
  const walk = (v, path) => {
    if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`));
    if (v && typeof v === "object") {
      if ("de" in v || "fr" in v) {
        if (!ok(v.de) || !ok(v.fr)) err("templates", "de/fr unvollständig: " + path);
      }
      for (const [k, x] of Object.entries(v)) if (k !== "de" && k !== "fr") walk(x, `${path}.${k}`);
    }
  };
  walk(tpl, "templates");
  console.log("Vorlagen geprüft.");
}
console.log(`\n${total} Übungen geprüft, ${errors} Fehler.`);
process.exit(errors ? 1 : 0);
