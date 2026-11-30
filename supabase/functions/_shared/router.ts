// GENERIERT aus src/lib/ai/router.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

import type { RouterOutput, RouterTool } from "./schemas.ts";
import { WORKSHEET_TYPES, type WorksheetType } from "./worksheet-types.ts";
import { MATERIAL_TYPES, type MaterialType } from "./material-types.ts";

// Übersetzt das Ergebnis des KI-Routers (oder der Stichwort-Heuristik) in
// einen Link auf das passende Werkzeug mit vorausgefüllten Feldern.
// Pfade ohne Sprachpräfix – der Browser ergänzt /de bzw. /fr.
// Die Heuristik versteht Anfragen auf Deutsch und Französisch.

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
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  douze: 12,
};

const NUM_WORD = "(\\d{1,2}|zwei|drei|vier|fünf|fuenf|sechs|sieben|acht|neun|zehn|zwölf|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|douze)";

function num(v: string | undefined): number | null {
  if (!v) return null;
  const n = Number.parseInt(v, 10);
  if (Number.isFinite(n)) return n;
  return NUMBER_WORDS[v.toLowerCase()] ?? null;
}

/** Ganzes Wort (auch mit Akzenten) – \b funktioniert für é/ü nicht zuverlässig. */
function word(pattern: string): RegExp {
  return new RegExp(`(^|[^a-zà-öø-ÿß])(?:${pattern})(?=$|[^a-zà-öø-ÿß])`, "i");
}

function firstMatch(q: string, table: Array<[RegExp, string]>): string {
  for (const [re, value] of table) if (re.test(q)) return value;
  return "unbekannt";
}

/** Einfache Stichwort-Heuristik (DE/FR), falls die KI nicht verfügbar ist. */
export function heuristicRoute(query: string): RouterOutput {
  const q = query.toLowerCase();

  const age = num(
    q.match(/(\d{1,2})\s*-?\s*jährig/)?.[1] ??
      q.match(/(\d{1,2})\s*jahre/)?.[1] ??
      q.match(/(\d{1,2})\s*ans/)?.[1],
  );
  const duration = num(q.match(/(\d{2,3})\s*-?\s*minüt/)?.[1] ?? q.match(/(\d{2,3})\s*min/)?.[1]);
  const group = num(
    q.match(new RegExp(`gruppe\\s+(?:von\\s+)?${NUM_WORD}`))?.[1] ??
      q.match(new RegExp(`groupe\\s+(?:de\\s+|d['’]\\s*)?${NUM_WORD}`))?.[1] ??
      q.match(new RegExp(`${NUM_WORD}\\s+(?:kinder|enfants)`))?.[1],
  );

  const quoted = query.match(/[„"“«]\s*([^“"”»]+?)\s*[“"”»]/)?.[1] ?? "";
  const themed =
    query.match(/(?:zum\s+thema|thema)\s+([^.,;]+)/i)?.[1] ??
    query.match(/(?:sur\s+le\s+thème\s+(?:des\s+|du\s+|de\s+la\s+|de\s+l['’]\s*|de\s+)?|thème\s*:?\s*|sur\s+les\s+|sur\s+le\s+|sur\s+la\s+|sur\s+l['’]\s*)([^.,;]+)/i)?.[1] ??
    "";
  // Thema vor Präpositionen abschneiden („Dinosaurier für …“, « dinosaures pour … »).
  const thema = (
    quoted || themed.split(/\s+(?:für|mit|ab|in|bei|von|pour|avec|chez|dans|en|de)\s+/i)[0]
  ).trim();

  const diagnoseMatch =
    q.match(word("dcd|dyspraxie|dyspraxique|adhs|ads|tdah|tdc|autismus|asperger|autisme|autiste|tsa|graphomotorik|graphomotricité"))?.[0]?.trim() ?? "";

  const manyExercises = /\d+\s+(übungen|exercices)/.test(q);

  let tool: RouterTool = "frei";
  if (/bericht|dokumentation|beobachtung formulieren|verlaufsbericht|compte[ -]rendu|bilan|rapport/.test(q)) tool = "bericht";
  else if (
    /arbeitsblatt|schwungübung|labyrinth|punkt-zu-punkt|spiegelbild|ausmalen|nachfahren|schneideübung|fiche|relier les points|point à point|repasser|découpage|graphisme/.test(q)
  )
    tool = "arbeitsblatt";
  else if (
    /würfel|stationskarte|memory|domino|urkunde|belohnung|wochenplan|bildkarte|mémo|diplôme|récompense|planning|cartes?[ -]images?|ateliers?/.test(q) ||
    word("dés?").test(q)
  )
    tool = "material";
  else if (/stunde|einheit|sitzung|parcours|stundenbild|séance|seance/.test(q)) tool = "stunde";
  else if (
    /förderziel|fördern von|verbessern|stärken|objectif|améliorer|renforcer|développer|favoriser|travailler/.test(q) &&
    !manyExercises
  )
    tool = "foerderziel";
  else if (diagnoseMatch && !manyExercises) tool = "diagnose";

  const arbeitsblattTyp = firstMatch(q, [
    [/schwung|graphisme|tracés? graphiques?|exercices graphiques/, "schwung"],
    [/labyrinth/, "labyrinth"],
    [/punkt|relier les points|point à point/, "punkte"],
    [/spiegel|symmetr|symétrie|miroir/, "spiegel"],
    [/schneid|découp/, "schneiden"],
    [/muster|suite logique|compléter la suite|motifs? à continuer/, "muster"],
    [/nachfahr|nachspur|repasser/, "nachfahren"],
    [/konzentration|concentration/, "konzentration"],
    [/wahrnehmung|perception/, "wahrnehmung"],
  ]) as WorksheetType | "unbekannt";

  const materialTyp = firstMatch(q, [
    [/würfelspiel|spielplan|jeu de dés?|jeu de plateau|plateau/, "wuerfelspiel"],
    [/würfel/, "wuerfel"],
    [word("dés?"), "wuerfel"],
    [/station|ateliers?/, "stationen"],
    [/memory|mémo/, "memory"],
    [/domino/, "domino"],
    [/urkunde|diplôme/, "urkunde"],
    [/belohnung|récompense/, "belohnung"],
    [/wochenplan|planning|semaine/, "wochenplan"],
    [/bildkarte|cartes?[ -]images?/, "bildkarten"],
  ]) as MaterialType | "unbekannt";

  return {
    tool,
    begruendung: "Stichwort-Zuordnung",
    felder: {
      alter: age,
      dauer: duration,
      setting: group
        ? "gruppe"
        : /einzel|ein kind|eines kindes|für ein|un enfant|individuel|pour un/.test(q)
          ? "einzel"
          : "unbekannt",
      gruppengroesse: group,
      thema,
      diagnose: diagnoseMatch,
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
