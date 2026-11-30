// GENERIERT aus src/lib/worksheets/defaults.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

import { guessMotif } from "./motifs.ts";
import type { WorksheetText, WorksheetType } from "./worksheet-types.ts";

// Standardtexte (ohne KI). Kindgerechte Arbeitsaufträge + Hinweis für die Fachkraft.

const BASE: Record<WorksheetType, { title: string; instruction: string; tip: string }> = {
  schwung: {
    title: "Schwungübungen",
    instruction:
      "Fahre die gestrichelten Linien mit dem Stift nach. Beginne immer beim dicken Punkt und schwinge locker weiter.",
    tip: "Bewegung vorher groß in der Luft oder an der Tafel ausführen; locker aus dem Handgelenk schwingen und auf entspannte Stifthaltung achten.",
  },
  nachfahren: {
    title: "Linien nachfahren",
    instruction: "Fahre jeden Weg vom Punkt bis zum Ziel nach, ohne den Stift abzusetzen.",
    tip: "Erst mit dem Finger, dann mit dem Stift. Gleichmäßiges Tempo und Blickführung beobachten; bei Doppellinien zwischen den Linien bleiben.",
  },
  labyrinth: {
    title: "Labyrinth",
    instruction: "Finde den Weg vom Start bis zum Ziel. Zeichne deinen Weg ein, ohne die Wände zu berühren.",
    tip: "Weg zuerst mit dem Finger suchen lassen (Handlungsplanung). Beobachten: Vorausschauen, Umgang mit Sackgassen, Stiftführung in engen Gängen.",
  },
  punkte: {
    title: "Punkt zu Punkt",
    instruction: "Verbinde die Punkte der Reihe nach. Beginne bei 1. Was entsteht? Male das Bild danach an.",
    tip: "Zahlen laut mitzählen lassen. Visuelle Suche, Zahlenfolge und Genauigkeit der Linienführung beobachten.",
  },
  muster: {
    title: "Muster fortsetzen",
    instruction: "Schau dir jede Reihe genau an. Wie geht das Muster weiter? Zeichne es in die leeren Kästchen.",
    tip: "Muster vorher laut benennen lassen (z. B. „Kreis, Quadrat, Kreis …“). Fördert serielle Wahrnehmung und Formwiedergabe.",
  },
  spiegel: {
    title: "Spiegelbilder",
    instruction: "Die Linie in der Mitte ist ein Spiegel. Zeichne die Figur auf der anderen Seite genau gespiegelt nach.",
    tip: "Punkte gemeinsam abzählen; zur Selbstkontrolle einen Spiegel oder die Faltprobe anbieten.",
  },
  schneiden: {
    title: "Schneideübungen",
    instruction: "Schneide mit der Schere genau auf den gestrichelten Linien bis zum Bild.",
    tip: "Daumen oben in der Schere, das Papier mit der Hilfshand drehen. Bei Bedarf Linkshänderschere bereitlegen.",
  },
  wahrnehmung: {
    title: "Genau hinschauen",
    instruction: "Schau dir das Bild im Kasten an. Kreise alle Bilder ein, die genau gleich aussehen.",
    tip: "Systematisches Absuchen Reihe für Reihe anregen. Bei Fehlern gemeinsam vergleichen: gedreht oder gespiegelt?",
  },
  konzentration: {
    title: "Konzentrationsblatt",
    instruction:
      "Suche alle Zeichen, die genauso aussehen wie das Zeichen im Kasten, und streiche sie durch. Arbeite Reihe für Reihe.",
    tip: "Benötigte Zeit und Fehler notieren, um den Verlauf zu dokumentieren. Arbeitstempo und Suchstrategie beobachten.",
  },
};

/** Typisches Förderziel je Blatt-Typ (auch als Kontext für die KI). */
export const WORKSHEET_TYPE_GOALS: Record<WorksheetType, string> = {
  schwung: "Flüssige, rhythmische Linienführung als Vorbereitung der Schreibbewegung (Graphomotorik)",
  nachfahren: "Auge-Hand-Koordination und kontrollierte Stiftführung",
  labyrinth: "Visuomotorik, Handlungsplanung und vorausschauendes Arbeiten",
  punkte: "Visuelle Suche, Zahlenfolge und präzise Linienführung",
  muster: "Serielle Wahrnehmung, Formkonstanz und Formwiedergabe",
  spiegel: "Raum-Lage-Wahrnehmung, Symmetrieverständnis und räumliche Orientierung",
  schneiden: "Feinmotorik, beidhändige Koordination und sichere Scherenführung",
  wahrnehmung: "Visuelle Differenzierung sowie Figur-Grund- und Raum-Lage-Wahrnehmung",
  konzentration: "Selektive Aufmerksamkeit, Ausdauer und systematisches Arbeiten",
};

export function defaultWorksheetText(type: WorksheetType, topic?: string): WorksheetText {
  const base = BASE[type] ?? BASE.schwung;
  const cleanTopic = (topic ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  return {
    title: cleanTopic ? `${base.title}: ${cleanTopic}` : base.title,
    instruction: base.instruction,
    motif: guessMotif(cleanTopic, "star"),
    tip: base.tip,
  };
}
