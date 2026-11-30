// GENERIERT aus src/lib/ai/router.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

import type { RouterOutput, RouterTool } from "./schemas.ts";
import { WORKSHEET_TYPES, type WorksheetType } from "./worksheet-types.ts";
import { MATERIAL_TYPES, type MaterialType } from "./material-types.ts";

// Übersetzt das Ergebnis des KI-Routers (oder der Stichwort-Heuristik) in
// einen Link auf das passende Werkzeug mit vorausgefüllten Feldern.

export const TOOL_PATHS: Record<RouterTool, string> = {
  stunde: "/app/stunde",
  arbeitsblatt: "/app/arbeitsblatt",
  material: "/app/material",
  foerderziel: "/app/foerderziele",
  diagnose: "/app/diagnosen",
  bericht: "/app/dokumentation",
  frei: "/app",
};

const NUMBER_WORDS: Record<string, number> = {
  zwei: 2,
  drei: 3,
  vier: 4,
  fünf: 5,
  fuenf: 5,
  sechs: 6,
  sieben: 7,
  acht: 8,
  neun: 9,
  zehn: 10,
  zwölf: 12,
};

function num(v: string | undefined): number | null {
  if (!v) return null;
  const n = Number.parseInt(v, 10);
  if (Number.isFinite(n)) return n;
  return NUMBER_WORDS[v.toLowerCase()] ?? null;
}

/** Einfache Stichwort-Heuristik, falls die KI nicht verfügbar ist. */
export function heuristicRoute(query: string): RouterOutput {
  const q = query.toLowerCase();

  const age = num(q.match(/(\d{1,2})\s*-?\s*jährig/)?.[1] ?? q.match(/(\d{1,2})\s*jahre/)?.[1]);
  const duration = num(q.match(/(\d{2,3})\s*-?\s*minüt/)?.[1] ?? q.match(/(\d{2,3})\s*min/)?.[1]);
  const group = num(
    q.match(/gruppe\s+(?:von\s+)?(\d{1,2}|zwei|drei|vier|fünf|fuenf|sechs|sieben|acht|neun|zehn|zwölf)/)?.[1] ??
      q.match(/(\d{1,2}|zwei|drei|vier|fünf|sechs|sieben|acht)\s+kinder/)?.[1],
  );
  const quoted = query.match(/[„"“]([^“"”]+)[“"”]/)?.[1] ?? "";
  const themed = query.match(/(?:zum\s+thema|thema)\s+([^.,;]+)/i)?.[1] ?? "";
  // Thema vor Präpositionen abschneiden („Dinosaurier für …“ → „Dinosaurier“).
  const thema = (quoted || themed.split(/\s+(?:für|mit|ab|in|bei|von)\s+/i)[0]).trim();

  const diagnoseMatch = q.match(/\b(dcd|dyspraxie|adhs|ads|autismus|asperger|graphomotorik)\b/);

  let tool: RouterTool = "frei";
  if (/bericht|dokumentation|beobachtung formulieren|verlaufsbericht/.test(q)) tool = "bericht";
  else if (/arbeitsblatt|schwungübung|labyrinth|punkt-zu-punkt|spiegelbild|ausmalen|nachfahren|schneideübung/.test(q))
    tool = "arbeitsblatt";
  else if (/würfel|stationskarte|memory|domino|urkunde|belohnung|wochenplan|bildkarte/.test(q)) tool = "material";
  else if (/stunde|einheit|sitzung|parcours|stundenbild/.test(q)) tool = "stunde";
  else if (/förderziel|fördern von|verbessern|stärken/.test(q) && !/\d+\s+übungen/.test(q)) tool = "foerderziel";
  else if (diagnoseMatch && !/\d+\s+übungen/.test(q)) tool = "diagnose";

  const arbeitsblattTyp: WorksheetType | "unbekannt" = /schwung/.test(q)
    ? "schwung"
    : /labyrinth/.test(q)
      ? "labyrinth"
      : /punkt/.test(q)
        ? "punkte"
        : /spiegel|symmetr/.test(q)
          ? "spiegel"
          : /schneid/.test(q)
            ? "schneiden"
            : /muster/.test(q)
              ? "muster"
              : /nachfahr|nachspur/.test(q)
                ? "nachfahren"
                : /konzentration/.test(q)
                  ? "konzentration"
                  : /wahrnehmung/.test(q)
                    ? "wahrnehmung"
                    : "unbekannt";

  const materialTyp: MaterialType | "unbekannt" = /würfelspiel|spielplan/.test(q)
    ? "wuerfelspiel"
    : /würfel/.test(q)
      ? "wuerfel"
      : /station/.test(q)
        ? "stationen"
        : /memory/.test(q)
          ? "memory"
          : /domino/.test(q)
            ? "domino"
            : /urkunde/.test(q)
              ? "urkunde"
              : /belohnung/.test(q)
                ? "belohnung"
                : /wochenplan/.test(q)
                  ? "wochenplan"
                  : /bildkarte/.test(q)
                    ? "bildkarten"
                    : "unbekannt";

  return {
    tool,
    begruendung: "Stichwort-Zuordnung",
    felder: {
      alter: age,
      dauer: duration,
      setting: group ? "gruppe" : /einzel|ein kind|eines kindes|für ein/.test(q) ? "einzel" : "unbekannt",
      gruppengroesse: group,
      thema,
      diagnose: diagnoseMatch?.[1] ?? "",
      foerderziel: tool === "foerderziel" ? query.trim().slice(0, 160) : "",
      arbeitsblattTyp,
      materialTyp,
    },
  };
}

function clampAge(n: number | null): number | null {
  if (n === null || !Number.isFinite(n)) return null;
  return Math.min(12, Math.max(3, Math.round(n)));
}

/** Link zum Werkzeug mit vorausgefüllten Feldern. auto=1 startet die Erstellung. */
export function routeToHref(route: RouterOutput, query: string): string | null {
  const f = route.felder;
  const p = new URLSearchParams();
  const age = clampAge(f.alter);
  if (age) p.set("age", String(age));

  switch (route.tool) {
    case "stunde": {
      if (f.dauer) p.set("duration", String(Math.min(120, Math.max(15, Math.round(f.dauer)))));
      if (f.setting === "gruppe" || (f.gruppengroesse ?? 0) > 1) {
        p.set("setting", "gruppe");
        if (f.gruppengroesse) p.set("groupSize", String(Math.min(15, Math.max(2, f.gruppengroesse))));
      } else if (f.setting === "einzel") p.set("setting", "einzel");
      const topic = [f.diagnose, f.thema].filter(Boolean).join(" – ");
      if (topic) p.set("topic", topic.slice(0, 200));
      if (f.foerderziel) p.set("goals", f.foerderziel.slice(0, 400));
      p.set("auto", "1");
      break;
    }
    case "arbeitsblatt":
      if (f.arbeitsblattTyp !== "unbekannt" && (WORKSHEET_TYPES as readonly string[]).includes(f.arbeitsblattTyp))
        p.set("type", f.arbeitsblattTyp);
      if (f.thema) p.set("topic", f.thema.slice(0, 80));
      if (f.foerderziel) p.set("goal", f.foerderziel.slice(0, 160));
      p.set("auto", "1");
      break;
    case "material":
      if (f.materialTyp !== "unbekannt" && (MATERIAL_TYPES as readonly string[]).includes(f.materialTyp))
        p.set("type", f.materialTyp);
      if (f.thema) p.set("topic", f.thema.slice(0, 80));
      if (f.foerderziel) p.set("goal", f.foerderziel.slice(0, 160));
      p.set("auto", "1");
      break;
    case "foerderziel":
      p.set("goal", (f.foerderziel || query).slice(0, 200));
      p.set("auto", "1");
      break;
    case "diagnose":
      p.set("diagnosis", (f.diagnose || f.thema || query).slice(0, 120));
      p.set("auto", "1");
      break;
    case "bericht":
      break;
    case "frei":
      return null;
  }
  const qs = p.toString();
  return `${TOOL_PATHS[route.tool]}${qs ? `?${qs}` : ""}`;
}
