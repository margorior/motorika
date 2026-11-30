// Fasst alle Migrationen zu supabase/setup.sql zusammen (zum Einfügen in den
// Supabase SQL Editor, ohne CLI). Aufruf: npm run build:setup-sql
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "supabase", "migrations");
const files = readdirSync(dir).filter((f) => /^\d+_.+\.sql$/.test(f)).sort();

const header = `-- ===========================================================================
-- Motorika – komplette Einrichtung in EINEM Schritt / installation complète
--
-- DE: Im Supabase-Dashboard → SQL Editor → „New query“ den GESAMTEN Inhalt
--     dieser Datei einfügen und „Run“ klicken. Nur einmal auf einem NEUEN
--     Projekt ausführen (Region Frankfurt / eu-central-1).
-- FR : Dans Supabase → SQL Editor → « New query », coller TOUT ce fichier puis
--      cliquer sur « Run ». Une seule fois, sur un projet NEUF (Francfort).
--
-- Automatisch erzeugt aus supabase/migrations/ (${files.join(", ")}).
-- Nicht von Hand ändern; neu erzeugen mit: npm run build:setup-sql
-- ===========================================================================
`;

const body = files
  .map((f) => `\n\n-- >>> ${f}\n\n${readFileSync(join(dir, f), "utf8").replace(/\r\n/g, "\n").trimEnd()}\n`)
  .join("");

writeFileSync(join(root, "supabase", "setup.sql"), header + body);
console.log(`supabase/setup.sql aus ${files.length} Migrationen erzeugt.`);
