// Erzeugt aus der zweisprachigen Bibliothek (src/data/library) je Sprache eine
// kompakte JSON-Datei: src/generated/library.de.json und library.fr.json.
// Der Profi-Bereich lädt sie bei Bedarf (dynamischer Import), statische Seiten
// (Elternbereich, Übungsseiten) importieren sie beim Build.
//
//   node scripts/build-library.mjs   (läuft automatisch vor `npm run dev` und `npm run build`)

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const libDir = join(root, "src", "data", "library");
const outDir = join(root, "src", "generated");
const LANGS = ["de", "fr"];

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const taxonomy = read(join(libDir, "taxonomy.json"));
const templates = read(join(libDir, "templates.json"));
const exDir = join(libDir, "exercises");
const exercises = readdirSync(exDir)
  .filter((f) => f.endsWith(".json"))
  .sort()
  .flatMap((f) => read(join(exDir, f)));

/**
 * Lokalisiert rekursiv: { de, fr } → Text der Sprache.
 * Hat ein Objekt außer de/fr weitere Felder (z. B. Rituale), landet der Text in `text`.
 */
function loc(value, lang) {
  if (Array.isArray(value)) return value.map((v) => loc(v, lang));
  if (value && typeof value === "object") {
    const keys = Object.keys(value);
    if (keys.includes("de") && keys.includes("fr")) {
      const own = value[lang];
      const rest = keys.filter((k) => k !== "de" && k !== "fr");
      if (!rest.length) return own;
      const out = {};
      for (const k of rest) out[k] = loc(value[k], lang);
      out.text = own;
      return out;
    }
    const out = {};
    for (const k of keys) out[k] = loc(value[k], lang);
    return out;
  }
  return value;
}

/** Französische Typografie: geschütztes Leerzeichen vor : ; ? ! und innerhalb von « ». */
function frenchSpacing(value) {
  if (typeof value === "string") {
    return value
      .replace(/ ([:;?!»])/g, " $1")
      .replace(/« /g, "« ");
  }
  if (Array.isArray(value)) return value.map(frenchSpacing);
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = frenchSpacing(v);
    return out;
  }
  return value;
}

const labelList = (list, lang, extra = () => ({})) =>
  list.map((x) => ({ id: x.id, label: x[lang], ...extra(x) }));

mkdirSync(outDir, { recursive: true });

for (const lang of LANGS) {
  const raw = {
    lang,
    version: taxonomy.version,
    taxonomy: {
      ageBands: taxonomy.ageBands,
      domains: labelList(taxonomy.domains, lang),
      problems: labelList(taxonomy.problems, lang, (p) => ({ domains: p.domains })),
      materials: labelList(taxonomy.materials, lang),
      places: labelList(taxonomy.places, lang),
      phases: labelList(taxonomy.phases, lang),
      settings: labelList(taxonomy.settings, lang),
    },
    exercises: exercises.map((x) => ({
      ...loc(x, lang),
      // Struktur-Felder unverändert übernehmen
      domains: x.domains,
      illustration: x.illustration,
      homeVersion: x.homeVersion ? x.homeVersion[lang] : null,
      safety: x.safety ? x.safety[lang] : null,
      adaptations: x.adaptations ? loc(x.adaptations, lang) : {},
    })),
    templates: {
      domains: loc(templates.domainTemplates, lang),
      problems: {
        disclaimer: loc(templates.problemDescriptions.disclaimer, lang),
        items: loc(templates.problemDescriptions.problems, lang),
      },
      themes: loc(templates.themes, lang),
      rituals: loc(templates.rituals, lang),
      parentLetter: loc(templates.parentLetter, lang),
      phrases: loc(templates.sessionPhrases, lang),
    },
  };
  const data = lang === "fr" ? frenchSpacing(raw) : raw;
  const file = join(outDir, `library.${lang}.json`);
  writeFileSync(file, JSON.stringify(data));
  console.log(`Bibliothek (${lang}): ${data.exercises.length} Übungen → ${file.replace(root, ".")}`);
}
