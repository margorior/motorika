// GENERIERT aus src/lib/ai/prompts.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

import type {
  ArbeitsblattInput,
  BerichtInput,
  DiagnoseInput,
  FoerderzielInput,
  FreiInput,
  MaterialInput,
  StundeInput,
} from "./inputs.ts";
import { MOTIF_KEYS } from "./motifs.ts";
import { WORKSHEET_TYPES } from "./worksheet-types.ts";
import { MATERIAL_TYPES } from "./material-types.ts";

// Diese Datei wird unverändert auch in der Supabase Edge Function verwendet
// (npm run edge:sync → supabase/functions/_shared/prompts.ts). Keine
// Browser- oder Next-spezifischen Importe!

/** Antwortsprache je UI-Sprache (Mehrsprachigkeit als Erweiterung vorbereitet). */
export const AI_LANGUAGES = {
  de: "Deutsch",
  fr: "Französisch",
  lb: "Luxemburgisch",
  en: "Englisch",
} as const;
export type AILocale = keyof typeof AI_LANGUAGES;

export function isAILocale(v: unknown): v is AILocale {
  return typeof v === "string" && v in AI_LANGUAGES;
}

/** Bezeichnungen der Arbeitsblatt-Arten für den Prompt. */
export const WORKSHEET_PROMPT_LABELS: Record<(typeof WORKSHEET_TYPES)[number], string> = {
  schwung: "Schwungübungen",
  nachfahren: "Linien nachfahren",
  labyrinth: "Labyrinth",
  punkte: "Punkt-zu-Punkt",
  muster: "Muster fortsetzen",
  spiegel: "Spiegelbilder",
  schneiden: "Schneideübungen",
  wahrnehmung: "Visuelle Wahrnehmung",
  konzentration: "Konzentrationsblatt",
};

/** Bezeichnungen der Materialarten für den Prompt. */
export const MATERIAL_PROMPT_LABELS: Record<(typeof MATERIAL_TYPES)[number], string> = {
  wuerfel: "Bewegungswürfel",
  stationen: "Stationskarten",
  urkunde: "Urkunde",
  belohnung: "Belohnungskarten",
  wochenplan: "Wochenplan",
  memory: "Memory",
  bildkarten: "Bildkarten",
  domino: "Domino",
  wuerfelspiel: "Würfelspiel",
};

/** Sprachspezifische Hinweise für die Antwort. */
const LANGUAGE_NOTES: Record<AILocale, string> = {
  de: "Verwende die in Luxemburg und im deutschsprachigen Raum üblichen Fachbegriffe. Kinder werden geduzt, Erwachsene gesiezt.",
  fr: "Verwende die in Luxemburg, Frankreich und Belgien üblichen französischen Fachbegriffe (z. B. psychomotricité, ergothérapie, séance, objectifs thérapeutiques, graphomotricité, motricité fine / globale, tenue du crayon, TDC/dyspraxie, TDAH, TSA). Kinder werden geduzt (tu), Erwachsene gesiezt (vous). Keine wörtlichen Übersetzungen aus dem Deutschen.",
  lb: "Kinder werden geduzt, Erwachsene gesiezt.",
  en: "Use international professional terminology. Address children informally.",
};

/** Ausdrückliche Vorgabe der Antwortsprache – wird an jeden Prompt angehängt. */
export function answerLanguageInstruction(locale: AILocale = "de"): string {
  const LANGUAGE = AI_LANGUAGES[locale];
  return `Antwortsprache: ${LANGUAGE}. Schreibe ALLE Texte im JSON (Titel, Beschreibungen, Listen, Hinweise) auf ${LANGUAGE} – auch wenn die Anfrage oder diese Anweisungen in einer anderen Sprache formuliert sind. Die JSON-Schlüssel und festen Werte (z. B. Motiv- oder Typ-Kennungen) bleiben unverändert.`;
}

/** Gemeinsamer Systemprompt – stabil gehalten (Prompt-Caching-freundlich). */
export function systemPrompt(locale: AILocale = "de"): string {
  const LANGUAGE = AI_LANGUAGES[locale];
  const NOTE = LANGUAGE_NOTES[locale];
  return `Du bist eine erfahrene Fachkraft für Psychomotorik und Ergotherapie mit langjähriger Praxis in Grundschulen, Maisons Relais und Förderzentren in Luxemburg. Du unterstützt Kolleginnen und Kollegen bei der Vorbereitung.

Arbeitsweise:
- Antworte ausschließlich auf ${LANGUAGE}, fachlich präzise, praxisnah und in klarer, freundlicher Sprache. ${NOTE} Verwende geschlechtergerechte Formen sparsam (z. B. „Fachkraft“, „das Kind“).
- Verbinde psychomotorische und ergotherapeutische Sichtweisen. Plane mit Material, das in Schule und Turnhalle üblich ist (Bänke, Matten, Reifen, Seile, Sandsäckchen, Bälle, Pylonen, Therapiekreisel, Alltagsmaterial).
- Achte auf Sicherheit (Abstände, Matten, Hilfestellung) und auf Freude, Selbstwirksamkeit und Erfolgserlebnisse.
- Formuliere Beobachtungskriterien konkret und beobachtbar (Verhalten, nicht Bewertung).
- Keine Heilversprechen und keine Diagnosen. Deine Vorschläge sind Anregungen, die von der Fachkraft geprüft und angepasst werden.
- Personenbezogene Daten: Verwende nie Namen. Sprich von „dem Kind“ oder nutze das angegebene Kürzel. Erfinde keine persönlichen Details.
- Literatur: Erfinde NIEMALS bibliografische Angaben (keine Autor-Jahr-Titel-Zitate, keine DOIs, keine Seitenzahlen). Nenne höchstens allgemein bekannte Ansätze und Rahmenmodelle (z. B. Sensorische Integrationstherapie nach Ayres, CO-OP-Ansatz, Motopädagogik/Psychomotorik nach Kiphard, kindzentrierte und kompetenzorientierte Psychomotorik, ICF-CY, Bobath-Konzept, Affolter-Modell, motorisches Lernen) und kennzeichne Unsicherheiten offen, etwa: „Die Evidenzlage ist uneinheitlich“.
- Halte dich exakt an das vorgegebene JSON-Schema. Leere Listen sind erlaubt, wenn etwas nicht passt.`;
}

function ageText(age: number | null | undefined): string {
  return age ? `${age} Jahre` : "nicht angegeben (Grundschulalter annehmen)";
}

export function stundePrompt(i: StundeInput): string {
  const setting =
    i.setting === "einzel" ? "Einzelsetting" : `Gruppe mit ${i.groupSize} Kindern`;
  return `Erstelle ein vollständiges Stundenbild.

Rahmen:
- Alter: ${ageText(i.age)}
- Dauer: ${i.duration} Minuten (die Minuten von Einstieg, Hauptteil und Abschluss ergeben zusammen genau ${i.duration})
- Setting: ${setting}
- Schwerpunkt: ${i.discipline === "beides" ? "Psychomotorik und Ergotherapie verbunden" : i.discipline === "ergotherapie" ? "Ergotherapie" : "Psychomotorik"}
- Diagnose oder Thema: ${i.topic || "keine Angabe"}
- Förderziele: ${i.goals || "aus Thema und Alter sinnvoll ableiten"}
- Raum / Material: ${i.space || "Turnhalle oder Bewegungsraum mit üblicher Ausstattung"}

Anforderungen:
- "ziele": 3–5 konkrete Förderziele.
- "material": vollständige Materialliste.
- "ablauf": Einstieg (Ankommen, Aufwärmen, Einstimmung), Hauptteil (2–4 Aktivitäten mit Aufbau und Durchführung), Abschluss (Ruhe, Reflexion). Jede Aktivität mit Minuten, die sich zur Phasendauer summieren.
- "differenzierung": je 2–4 Ideen leichter/schwerer.
- "varianten": 2–4 alternative Ideen oder Themenvarianten.
- "dokumentation": was nach der Stunde dokumentiert werden sollte (3–5 Punkte).
- "beobachtungskriterien": 4–6 beobachtbare Kriterien.
- "hausaufgabe": eine kleine, alltagstaugliche Übung für zu Hause (ohne Spezialmaterial).
- "hinweise": Sicherheit und Anpassungen (2–4 Punkte).`;
}

export function foerderzielPrompt(i: FoerderzielInput): string {
  return `Förderziel: "${i.goal}"
Alter: ${ageText(i.age)}

Erstelle eine Ideensammlung für die Praxis:
- "aktivitaeten": 4–6 Aktivitäten (Name, kurze Beschreibung, passendes Alter).
- "spiele": 3–5 Spiele.
- "arbeitsblaetter": 2–4 passende Arbeitsblätter. "typ" muss einer dieser Werte sein: ${WORKSHEET_TYPES.join(", ")}. "thema" ist ein kindgerechtes Motto (z. B. "Dinosaurier").
- "materialien": 4–8 Materialien.
- "beobachtungskriterien": 4–6 beobachtbare Kriterien.
- "begruendung": "text" erklärt in 4–6 Sätzen, warum diese Förderung sinnvoll ist (entwicklungs- und motorikbezogen). "ansaetze" nennt 2–4 bekannte Ansätze oder Rahmenmodelle OHNE konkrete Literaturangaben. "unsicherheit" ordnet die Evidenzlage ehrlich ein.`;
}

export function diagnosePrompt(i: DiagnoseInput): string {
  return `Thema / Diagnose: "${i.diagnosis}"
Alter: ${ageText(i.age)}

Erstelle Förderideen für Psychomotorik und Ergotherapie im schulischen Kontext. Das ist keine Diagnostik.
- "kurzinfo": 3–4 sachliche Sätze, was im Alltag häufig beobachtet wird (ohne zu verallgemeinern).
- "schwerpunkte": 4–6 Förderschwerpunkte.
- "uebungen": 6–8 Übungen (Name, Beschreibung, Förderbereich).
- "stundenideen": 2–3 Stundenideen (Titel, Ablauf in 2–4 Sätzen).
- "foerderideen": 4–6 Ideen für Alltag und Klasse.
- "hinweise": 3–5 Hinweise für die Zusammenarbeit mit Lehrkräften und Eltern.`;
}

const REPORT_TYPES: Record<BerichtInput["reportType"], string> = {
  beobachtung: "eine professionelle Beobachtung (Verhaltensbeschreibung, wertfrei)",
  verlauf: "einen Verlaufsbericht (Ausgangslage, Verlauf, aktueller Stand, nächste Schritte)",
  abschluss: "einen Abschlussbericht (Ausgangslage, Förderverlauf, Ergebnis, Empfehlungen)",
  elterninfo: "eine verständliche, wertschätzende Information für Eltern (ohne Fachjargon)",
};

export function berichtPrompt(i: BerichtInput): string {
  return `Formuliere aus den Stichpunkten ${REPORT_TYPES[i.reportType]}.

- Kind: Kürzel "${i.kuerzel}", ${ageText(i.age)}
- Zeitraum: ${i.period || "nicht angegeben"}

Stichpunkte der Fachkraft:
"""
${i.notes}
"""

Regeln:
- Verwende ausschließlich die Informationen aus den Stichpunkten. Erfinde keine Testergebnisse, Werte oder Ereignisse. Fehlt etwas, lasse es weg.
- Bezeichne das Kind nur mit dem Kürzel oder als „das Kind“.
- Sachlich, beschreibend, ressourcenorientiert; Beobachtungen und Interpretationen trennen.
- "abschnitte": 3–6 Abschnitte mit passenden Überschriften. "empfehlungen": 2–5 Empfehlungen, die sich aus den Stichpunkten ergeben.`;
}

export function freiPrompt(i: FreiInput): string {
  return `Anfrage einer Fachkraft:
"""
${i.query}
"""

Beantworte die Anfrage praxisnah. Gliedere in 2–6 Abschnitte mit kurzer Erklärung ("text") und konkreten Punkten ("punkte"), z. B. Übungen mit kurzer Anleitung. "hinweis": kurzer Sicherheits- oder Anpassungshinweis.`;
}

export function arbeitsblattPrompt(i: ArbeitsblattInput, typeGoal: string): string {
  const typeLabel = WORKSHEET_PROMPT_LABELS[i.type];
  return `Gestalte die Texte für ein Arbeitsblatt. Die Linien und Formen werden automatisch gezeichnet – du lieferst nur Texte und ein Motiv.

- Art: ${typeLabel} (typisches Förderziel: ${typeGoal})
- Alter: ${ageText(i.age)}
- Schwierigkeit: ${i.difficulty} von 3
- Thema: ${i.topic || "frei wählbar, kindgerecht"}
- Förderziel: ${i.goal || typeGoal}

Anforderungen:
- "title": kurz und kindgerecht, passend zum Thema (max. 40 Zeichen).
- "instruction": Arbeitsauftrag in 1–2 sehr einfachen Sätzen, direkt an das Kind (Du-Form), max. 120 Zeichen.
- "motif": das passendste Motiv aus: ${MOTIF_KEYS.join(", ")}.
- "tip": Hinweis für die Fachkraft (Stifthaltung, Sitzposition, Variation), max. 160 Zeichen.`;
}

const MATERIAL_SPECS: Record<(typeof MATERIAL_TYPES)[number], string> = {
  wuerfel:
    'Bewegungswürfel: genau 6 Einträge in "faces". Jeder "text" ist ein kurzer Bewegungsauftrag (max. 45 Zeichen), z. B. „Hüpfe 5-mal wie ein Frosch“.',
  stationen:
    'Stationskarten: genau 4 Stationen. "title" kurz, "instruction" 2–3 kurze Sätze (max. 220 Zeichen), "material" kurz.',
  urkunde:
    'Urkunde: "title" (z. B. „Urkunde“ oder „Bewegungsprofi“), "achievement" (max. 40 Zeichen, wofür), "text" (1–2 Sätze, max. 160 Zeichen). Keine Namen.',
  belohnung:
    'Belohnungskarten: genau 8 Karten mit kurzem, positivem Text (max. 40 Zeichen), z. B. „Super balanciert!“.',
  wochenplan:
    'Wochenplan für zu Hause: "intro" (1–2 Sätze an Kind und Eltern), genau 5 Zeilen in "rows" mit "exercise" (max. 35 Zeichen) und "detail" (max. 70 Zeichen).',
  memory:
    'Memory: genau 8 Paare in "pairs" mit "label" (1–3 Wörter, z. B. Bewegung oder Begriff) und Motiv. "rule": Spielregel in 1–2 Sätzen (z. B. bei einem Paar die Bewegung ausführen).',
  bildkarten:
    'Bildkarten: genau 12 Karten mit "word" (1–3 Wörter, z. B. „springen“) und passendem Motiv.',
  domino:
    'Domino: genau 10 Elemente in "items" mit "word" (1–2 Wörter) und eindeutig passendem Motiv (jedes Motiv nur einmal).',
  wuerfelspiel:
    'Würfelspiel: genau 20 Felder in "fields" mit kurzem Bewegungsauftrag (max. 28 Zeichen) oder leerem Text für Ruhefelder; "rules": 3–4 kurze Spielregeln.',
};

export function materialPrompt(i: MaterialInput): string {
  const typeLabel = MATERIAL_PROMPT_LABELS[i.type];
  return `Erstelle die Inhalte für druckbares Material. Das Layout wird automatisch gestaltet – du lieferst nur die Inhalte.

- Material: ${typeLabel}
- Alter: ${ageText(i.age)}
- Thema: ${i.topic || "frei wählbar, kindgerecht"}
- Förderziel: ${i.goal || "allgemeine motorische Förderung"}

${MATERIAL_SPECS[i.type]}
"title": kurzer Titel passend zum Thema. Motive nur aus: ${MOTIF_KEYS.join(", ")}.
Kindgerechte Du-Form, sichere Bewegungen ohne Spezialmaterial.`;
}

export function routerPrompt(query: string): string {
  return `Ordne die Anfrage einer Fachkraft dem passenden Werkzeug zu und extrahiere Felder. Die Anfrage kann auf Deutsch oder Französisch formuliert sein; übernimm Thema und Förderziel in der Sprache der Anfrage.

Werkzeuge:
- "stunde": vollständige Stunde/Einheit/Sitzung/Parcours planen (auch „Stunde passend zu einem Buch“, „Motorikparcours für eine Gruppe“).
- "arbeitsblatt": druckbares Arbeitsblatt (Schwungübungen, Labyrinth, Punkt-zu-Punkt, Muster, Spiegelbild, Schneiden, Nachfahren, Wahrnehmung, Konzentration).
- "material": Bewegungswürfel, Stationskarten, Memory, Domino, Würfelspiel, Urkunde, Belohnungskarten, Wochenplan, Bildkarten.
- "foerderziel": Ideen zu einem Förderziel (z. B. „Stifthaltung verbessern“).
- "diagnose": Förderideen zu einer Diagnose (DCD, ADHS, Autismus, Graphomotorik …), wenn keine ganze Stunde verlangt ist.
- "bericht": Bericht, Beobachtung oder Dokumentation formulieren.
- "frei": alles andere, z. B. Übungssammlungen („10 Übungen zur bilateralen Koordination“).

Felder: unbekannte Zahlen = null, unbekannte Texte = "". "thema" = Motto/Buch/Thema, "arbeitsblattTyp" und "materialTyp" nur wenn passend, sonst "unbekannt".
Werte für arbeitsblattTyp: ${WORKSHEET_TYPES.join(", ")}. Werte für materialTyp: ${MATERIAL_TYPES.join(", ")}.

Anfrage:
"""
${query}
"""`;
}
