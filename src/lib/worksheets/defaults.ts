import { guessMotif, type MotifKey } from "@/lib/motifs";
import type { WorksheetText, WorksheetType } from "./types";

// Texte der Arbeitsblätter – Deutsch und Französisch. Kindgerechte Arbeitsaufträge
// (Du-Form bzw. Tutoiement) + Hinweis für die Fachkraft (Sie-Form bzw. Vouvoiement).
// Titel = Blattart + Thema (aus templates.themes), Motiv passend zum Thema.

type Lang = "de" | "fr";
type BaseText = { title: string; instruction: string; tip: string };

const BASE_DE: Record<WorksheetType, BaseText> = {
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

const BASE_FR: Record<WorksheetType, BaseText> = {
  schwung: {
    title: "Exercices graphiques",
    instruction:
      "Repasse les lignes en pointillés avec ton crayon. Commence toujours au gros point et continue d’un geste souple.",
    tip: "Faites d’abord le geste en grand, dans l’air ou au tableau ; mouvement souple à partir du poignet, en veillant à une tenue du crayon détendue.",
  },
  nachfahren: {
    title: "Suivre les chemins",
    instruction: "Suis chaque chemin du point jusqu’à l’arrivée, sans lever ton crayon.",
    tip: "D’abord avec le doigt, puis au crayon. Observez la régularité du tracé et le guidage du regard ; avec les doubles lignes, l’enfant reste entre les traits.",
  },
  labyrinth: {
    title: "Labyrinthe",
    instruction: "Trouve le chemin du départ jusqu’à l’arrivée. Trace ton chemin sans toucher les murs.",
    tip: "Laissez d’abord l’enfant chercher le chemin avec le doigt (planification de l’action). Observez l’anticipation, la gestion des impasses et le guidage du crayon dans les passages étroits.",
  },
  punkte: {
    title: "Relie les points",
    instruction: "Relie les points dans l’ordre en commençant par 1. Que vois-tu apparaître ? Colorie ensuite le dessin.",
    tip: "Faites compter les nombres à voix haute. Observez la recherche visuelle, la suite numérique et la précision du tracé.",
  },
  muster: {
    title: "Continue la suite",
    instruction: "Regarde bien chaque ligne. Comment continue la suite ? Dessine-la dans les cases vides.",
    tip: "Faites d’abord nommer la suite à voix haute (p. ex. « rond, carré, rond… »). L’exercice travaille la perception sérielle et la reproduction de formes.",
  },
  spiegel: {
    title: "Dessins en miroir",
    instruction: "La ligne du milieu est un miroir. Dessine la figure de l’autre côté, exactement comme dans un miroir.",
    tip: "Comptez les points ensemble ; proposez un miroir ou le test du pliage pour l’autocorrection.",
  },
  schneiden: {
    title: "Exercices de découpage",
    instruction: "Découpe avec tes ciseaux bien sur les lignes en pointillés, jusqu’au dessin.",
    tip: "Pouce en haut dans l’anneau des ciseaux, la main d’appui fait tourner la feuille. Prévoyez si besoin des ciseaux pour gaucher.",
  },
  wahrnehmung: {
    title: "Bien regarder",
    instruction: "Regarde le dessin dans le cadre. Entoure tous les dessins qui sont exactement pareils.",
    tip: "Encouragez une recherche systématique, ligne par ligne. En cas d’erreur, comparez ensemble : tourné ou en miroir ?",
  },
  konzentration: {
    title: "Fiche d’attention",
    instruction:
      "Cherche tous les signes identiques à celui du cadre et barre-les. Avance ligne par ligne.",
    tip: "Notez le temps nécessaire et les erreurs pour documenter l’évolution. Observez le rythme de travail et la stratégie de recherche.",
  },
};

/** Typisches Förderziel je Blatt-Typ (Deutsch). */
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

/** Objectif thérapeutique typique par type de fiche (français). */
export const WORKSHEET_TYPE_GOALS_FR: Record<WorksheetType, string> = {
  schwung: "Tracé fluide et rythmé pour préparer le geste d’écriture (graphomotricité)",
  nachfahren: "Coordination œil-main et guidage contrôlé du crayon",
  labyrinth: "Visuo-motricité, planification de l’action et anticipation",
  punkte: "Recherche visuelle, suite numérique et tracé précis",
  muster: "Perception sérielle, constance de la forme et reproduction de formes",
  spiegel: "Perception de la position dans l’espace, compréhension de la symétrie et orientation spatiale",
  schneiden: "Motricité fine, coordination bimanuelle et maniement sûr des ciseaux",
  wahrnehmung: "Discrimination visuelle, perception figure-fond et perception de la position dans l’espace",
  konzentration: "Attention sélective, endurance et travail méthodique",
};

export function defaultWorksheetText(type: WorksheetType, topic?: string, lang: Lang = "de"): WorksheetText {
  const table = lang === "fr" ? BASE_FR : BASE_DE;
  const base = table[type] ?? table.schwung;
  const cleanTopic = (topic ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
  // Französische Typografie: geschütztes Leerzeichen vor dem Doppelpunkt
  const sep = lang === "fr" ? " : " : ": ";
  return {
    title: cleanTopic ? `${base.title}${sep}${cleanTopic}` : base.title,
    instruction: base.instruction,
    motif: guessMotif(cleanTopic, "star"),
    tip: base.tip,
  };
}

/** Motiv (Symbol) je Thema der Bibliothek (templates.themes). */
const THEME_MOTIFS: Record<string, MotifKey> = {
  dschungel: "leaf",
  piraten: "ship",
  weltraum: "rocket",
  zoo: "panda",
  zirkus: "tent",
  bauernhof: "carrot",
  unterwasser: "fish",
  ritter: "castle",
  winter: "snowflake",
  maerchenwald: "crown",
  dinosaurier: "dino",
  baustelle: "house",
};

export function themeMotif(themeId: string | null | undefined, fallback: MotifKey = "star"): MotifKey {
  return (themeId && THEME_MOTIFS[themeId]) || fallback;
}

/** Text eines Arbeitsblatts aus Blattart und Thema (ohne Thema: neutraler Titel). */
export function worksheetTextFor(
  type: WorksheetType,
  theme: { id: string; name: string } | null,
  lang: Lang = "de",
): WorksheetText {
  const base = defaultWorksheetText(type, theme?.name, lang);
  return theme ? { ...base, motif: themeMotif(theme.id, base.motif) } : { ...base, motif: "star" };
}
