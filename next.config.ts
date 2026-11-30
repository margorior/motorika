import type { NextConfig } from "next";

// Statischer Export für GitHub Pages (https://margorior.github.io/motorika/).
// NEXT_PUBLIC_BASE_PATH = "/motorika" im GitHub-Workflow, lokal leer.
// Es gibt keinen Next-Server: Sicherheits-Header können nicht gesetzt werden,
// die Content-Security-Policy steht als <meta> im Root-Layout (src/app/layout.tsx).

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
  // Globale 404-Seite (src/app/global-not-found.tsx), da die Root-Layouts
  // unter /[lang] bzw. (root) liegen und es kein gemeinsames Layout gibt.
  experimental: { globalNotFound: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
