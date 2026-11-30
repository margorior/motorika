// Lokale Vorschau des statischen Exports wie auf GitHub Pages:
//   NEXT_PUBLIC_BASE_PATH=/motorika npm run build
//   npm run serve:out            → http://localhost:4173/motorika/
// Optional: PORT=5000 BASE_PATH=/motorika node scripts/serve-out.mjs

import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";

const root = resolve("out");
const port = Number(process.env.PORT || 4173);
const basePath = (process.env.BASE_PATH ?? "/motorika").replace(/\/+$/, "");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

function send(res, status, file) {
  res.writeHead(status, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(res);
}

if (!existsSync(root)) {
  console.error("Ordner out/ fehlt – zuerst `npm run build` ausführen.");
  process.exit(1);
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let path = decodeURIComponent(url.pathname);
  if (basePath) {
    if (path === basePath) {
      res.writeHead(301, { Location: `${basePath}/` });
      return res.end();
    }
    if (!path.startsWith(`${basePath}/`)) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end(`Nicht gefunden – die Seite liegt unter ${basePath}/`);
    }
    path = path.slice(basePath.length);
  }
  const file = normalize(join(root, path));
  if (!file.startsWith(root + sep) && file !== root) {
    res.writeHead(403);
    return res.end();
  }
  // Wie GitHub Pages: Ordner → index.html, ohne Slash → Weiterleitung
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) {
      res.writeHead(301, { Location: `${basePath}${path}/${url.search}` });
      return res.end();
    }
    const index = join(file, "index.html");
    if (existsSync(index)) return send(res, 200, index);
  } else if (existsSync(file)) {
    return send(res, 200, file);
  } else if (existsSync(`${file}.html`)) {
    return send(res, 200, `${file}.html`);
  }
  const notFound = join(root, "404.html");
  if (existsSync(notFound)) return send(res, 404, notFound);
  res.writeHead(404);
  res.end();
}).listen(port, () => {
  console.log(`Statische Vorschau: http://localhost:${port}${basePath}/`);
});
