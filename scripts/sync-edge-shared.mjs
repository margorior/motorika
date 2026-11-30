// Kopiert die reinen (framework-freien) Module aus src/ in die Supabase Edge
// Function (supabase/functions/_shared/), damit Prompts, Schemas, PII-Filter
// und Router nur EINE Quelle haben. Importe werden für Deno umgeschrieben
// (relative Pfade mit .ts, zod als npm:-Specifier).
//
//   node scripts/sync-edge-shared.mjs     (läuft automatisch vor `npm run build`)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "supabase", "functions", "_shared");

const ZOD = "npm:zod@4.6.7";

// Quelle → Zieldatei
const FILES = {
  "src/lib/motifs.ts": "motifs.ts",
  "src/lib/worksheets/types.ts": "worksheet-types.ts",
  "src/lib/worksheets/defaults.ts": "worksheet-defaults.ts",
  "src/lib/material/types.ts": "material-types.ts",
  "src/lib/privacy/pii.ts": "pii.ts",
  "src/lib/ai/schemas.ts": "schemas.ts",
  "src/lib/ai/inputs.ts": "inputs.ts",
  "src/lib/ai/prompts.ts": "prompts.ts",
  "src/lib/ai/router.ts": "router.ts",
};

// Importpfade (je Quelldatei relativ bzw. @/-Alias) → Ziel in _shared
const IMPORTS = {
  "@/lib/motifs": "./motifs.ts",
  "@/lib/worksheets/types": "./worksheet-types.ts",
  "@/lib/material/types": "./material-types.ts",
  "@/lib/privacy/pii": "./pii.ts",
  "@/lib/ai/schemas": "./schemas.ts",
  "@/lib/ai/inputs": "./inputs.ts",
  "./types": "./worksheet-types.ts", // nur in worksheets/defaults.ts
  "./schemas": "./schemas.ts",
  "./inputs": "./inputs.ts",
  zod: ZOD,
};

mkdirSync(outDir, { recursive: true });

for (const [src, target] of Object.entries(FILES)) {
  const code = readFileSync(join(root, src), "utf8");
  const rewritten = code.replace(/(from\s+|import\s+)(["'])([^"']+)\2/g, (match, kw, q, spec) => {
    if (spec in IMPORTS) return `${kw}${q}${IMPORTS[spec]}${q}`;
    throw new Error(`${src}: Import "${spec}" ist in der Edge Function nicht verfügbar.`);
  });
  const header = `// GENERIERT aus ${src} – nicht von Hand ändern.\n// Aktualisieren: node scripts/sync-edge-shared.mjs\n\n`;
  writeFileSync(join(outDir, target), header + rewritten);
}

console.log(`Edge-Function-Module synchronisiert (${Object.keys(FILES).length} Dateien).`);
