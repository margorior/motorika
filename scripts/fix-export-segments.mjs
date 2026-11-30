// Workaround für einen Windows-Fehler im statischen Export von Next.js 16:
// Die Prefetch-Dateien der Segmente sollen „__next.<segment>.<…>.txt“ heißen,
// unter Windows entstehen wegen „\“ im Pfad aber Unterordner
// („__next.<segment>/<…>.txt“) → 404 beim Prefetch im Browser.
// Dieses Skript (postbuild) zieht sie wieder flach. Unter Linux/macOS
// (z. B. GitHub Actions) entsteht der Fehler nicht – dann tut es nichts.

import { readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const outDir = "out";

function filesIn(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? filesIn(p) : [p];
  });
}

function walk(dir) {
  let fixed = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const file of filesIn(p)) {
        const rel = relative(p, file).split(sep).join(".");
        renameSync(file, join(dir, `${name}.${rel}`));
        fixed += 1;
      }
      rmSync(p, { recursive: true, force: true });
    } else {
      fixed += walk(p);
    }
  }
  return fixed;
}

if (process.platform === "win32") {
  try {
    const n = walk(outDir);
    if (n) console.log(`Export-Segmente korrigiert (Windows): ${n} Dateien.`);
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}
