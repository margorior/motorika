// Wörterbuch für das Verstehen freier Anfragen (Deutsch und Französisch).
// Alle Muster arbeiten auf normalisiertem Text (klein, ohne Akzente, ß→ss),
// siehe normalize() in text.ts. Ein Muster ist ein Wortanfang; danach darf das
// Wort weitergehen (z. B. "dyspraxi" trifft „Dyspraxie“ und „dyspraxique“).

export type LexEntry = { id: string; patterns: string[] };

/** Problem-IDs (taxonomy.problems). Spezifische Einträge zuerst. */
export const PROBLEM_LEXICON: LexEntry[] = [
  { id: "dcd", patterns: ["dyspraxi", "dcd", "tdc", "koordinationsstorung", "trouble developpemental de la coordination", "trouble de la coordination", "uemf", "entwicklungsdyspraxie"] },
  { id: "adhs", patterns: ["adhs", "ads", "tdah", "tda", "hyperaktiv", "hyperactivi", "aufmerksamkeitsdefizit", "deficit de l'attention", "trouble de l'attention"] },
  { id: "autismus", patterns: ["autis", "asperger", "tsa", "ass", "spectre de l'autisme", "autismus-spektrum"] },
  { id: "dysgraphie", patterns: ["dysgraph", "schreibschwierigkeit", "schreibprobleme", "schreibstorung", "difficultes d'ecriture", "difficulte d'ecriture", "ecrit mal", "schreibt unleserlich"] },
  { id: "stifthaltung", patterns: ["stifthaltung", "stiftgriff", "stifthalt", "tenue du crayon", "tenir le crayon", "tenue de crayon", "prise du crayon", "tient mal son crayon", "faustgriff"] },
  { id: "schere", patterns: ["schere", "scheren", "schneiden mit der schere", "ciseaux", "decoupage", "decouper"] },
  { id: "entwicklungsverzoegerung", patterns: ["entwicklungsverzogerung", "entwicklungsruckstand", "retard de developpement", "retard moteur", "retard psychomoteur", "motorischer ruckstand"] },
  { id: "ungeschick", patterns: ["ungeschick", "tollpatsch", "maladress", "maladroit", "stolpert oft", "faellt oft", "fallt oft", "tombe souvent"] },
  { id: "gleichgewicht_p", patterns: ["gleichgewichtsproblem", "gleichgewichtsstorung", "gleichgewichtsschwierigkeit", "troubles de l'equilibre", "trouble de l'equilibre", "probleme d'equilibre", "problemes d'equilibre", "manque d'equilibre", "unsicheres gleichgewicht"] },
  { id: "hypotonie", patterns: ["hypoton", "schlaffe muskulatur", "geringe muskelspannung", "tonus faible", "manque de tonus", "muskelhypotonie"] },
  { id: "hypertonie", patterns: ["hyperton", "verspannt", "verkrampf", "tensions", "crispe", "crispation", "raideur"] },
  { id: "haltung_p", patterns: ["haltungsschwach", "schlechte haltung", "haltungsproblem", "sitzhaltung", "korperhaltung", "maintien postural", "posture", "se tient mal", "avachi", "haltung"] },
  { id: "kraft_p", patterns: ["wenig kraft", "kraftlos", "schwache muskulatur", "muskelschwach", "manque de force", "peu de force", "manque d'endurance", "ermudet schnell", "se fatigue vite"] },
  { id: "lateralitaet_p", patterns: ["lateralit", "handigkeit", "links und rechts", "links-rechts", "gauche et droite", "gaucher", "droitier"] },
  { id: "koerperschema_p", patterns: ["korperschema", "schema corporel", "korperwahrnehmung", "image du corps", "conscience du corps"] },
  { id: "raum_p", patterns: ["raumorientierung", "raumlage", "raumliche orientierung", "orientation spatiale", "reperage dans l'espace", "organisation spatiale"] },
  { id: "rhythmus_p", patterns: ["rhythmus", "taktgefuhl", "rythme", "structuration temporelle"] },
  { id: "visuo", patterns: ["visuomotor", "visuo-", "visuell", "visuelle wahrnehmung", "perception visuelle", "visuospatial", "visuo-spatial", "visuo spatial"] },
  { id: "konzentration", patterns: ["konzentration", "unkonzentriert", "ablenkbar", "concentration", "se concentrer", "distrait", "dekonzentriert"] },
  { id: "unruhe", patterns: ["unruh", "zappel", "agite", "agitation", "instabilite psychomotrice", "bouge tout le temps", "kann nicht stillsitzen"] },
  { id: "hemmung", patterns: ["angst", "schuchtern", "gehemmt", "anxi", "timide", "inhibition psychomotrice", "inhibe", "peur", "zuruckhaltend"] },
  { id: "emotionsregulation", patterns: ["wut", "jahzorn", "colere", "crises", "regulation emotionnelle", "emotionsregulation", "frustrationstoleranz", "frustration"] },
  { id: "selbstvertrauen", patterns: ["selbstvertrauen", "selbstbewusst", "selbstwert", "confiance en soi", "estime de soi", "manque de confiance"] },
  { id: "sozial_p", patterns: ["sozial", "kontaktschwierig", "relationnel", "difficultes relationnelles", "interactions sociales", "jouer avec les autres", "spielt nicht mit anderen"] },
  { id: "sensorik", patterns: ["sensorisch", "reizverarbeitung", "reizuberflutung", "sensoriel", "traitement sensoriel", "hypersensib", "hyposensib", "wahrnehmungsstorung"] },
  { id: "selbststaendigkeit", patterns: ["selbststandigkeit", "selbstandigkeit", "anziehen", "schnursenkel", "schleife binden", "besteck", "lacets", "s'habiller", "habillage", "couverts", "autonomie au quotidien"] },
  { id: "fruehgeburt", patterns: ["fruhgeburt", "fruhgeboren", "fruhchen", "prematur", "ne premature", "nee prematuree"] },
];

/** Domänen (Förderziele), wenn kein Problem genannt wird. */
export const DOMAIN_LEXICON: LexEntry[] = [
  { id: "gleichgewicht", patterns: ["gleichgewicht", "balance", "balancier", "equilibre"] },
  { id: "bilateral", patterns: ["bilateral", "beidhandig", "beidseitig", "coordination bilaterale", "deux mains"] },
  { id: "auge_hand", patterns: ["auge-hand", "auge hand", "oculo-manuel", "oculomanuel", "werfen und fangen", "fangen", "lancer", "attraper"] },
  { id: "graphomotorik", patterns: ["graphomotor", "schwungubung", "schreiben", "ecriture", "graphisme", "trace"] },
  { id: "feinmotorik", patterns: ["feinmotor", "fingerfertig", "motricite fine", "manipulation", "pince fine"] },
  { id: "koordination", patterns: ["koordination", "coordination", "grobmotor", "motricite globale"] },
  { id: "koerperschema", patterns: ["korperschema", "schema corporel", "korperbewusst"] },
  { id: "lateralitaet", patterns: ["lateralit", "seitigkeit"] },
  { id: "raum", patterns: ["raumorientierung", "raumwahrnehmung", "orientation spatiale", "espace"] },
  { id: "rhythmus", patterns: ["rhythm", "rythm"] },
  { id: "tonus", patterns: ["tonus", "muskelspannung", "regulation tonique"] },
  { id: "haltung", patterns: ["haltung", "maintien", "posture", "rumpfstabil", "gainage", "sitzhaltung"] },
  { id: "planung", patterns: ["handlungsplanung", "bewegungsplanung", "praxie", "planification", "planung"] },
  { id: "kraft", patterns: ["kraft", "ausdauer", "force", "endurance", "muskel"] },
  { id: "aufmerksamkeit", patterns: ["aufmerksamkeit", "attention", "konzentration", "concentration"] },
  { id: "impulskontrolle", patterns: ["impuls", "warten konnen", "inhibition", "stopp-spiel", "patience"] },
  { id: "entspannung", patterns: ["entspann", "ruhe", "beruhig", "relax", "detente", "calme", "apais"] },
  { id: "emotion", patterns: ["gefuhl", "emotion", "selbstvertrauen", "confiance"] },
  { id: "sozial", patterns: ["sozial", "kooperation", "teamarbeit", "cooperation", "social"] },
  { id: "taktil", patterns: ["taktil", "tactile", "fuhlen", "toucher", "beruhrung"] },
  { id: "vestibulaer", patterns: ["vestibul", "schaukeln", "drehen", "se balancer"] },
  { id: "propriozeption", patterns: ["propriozep", "proprioce", "tiefensensib"] },
  { id: "visuell", patterns: ["visuelle wahrnehmung", "perception visuelle", "sehen", "visuel"] },
  { id: "alltag", patterns: ["alltag", "autonomie", "quotidien", "selbststandig"] },
];

export const THEME_LEXICON: LexEntry[] = [
  { id: "dinosaurier", patterns: ["dino", "dinosaur", "saurier"] },
  { id: "dschungel", patterns: ["dschungel", "urwald", "jungle", "regenwald", "foret tropicale"] },
  { id: "piraten", patterns: ["pirat", "schatz", "tresor", "corsaire"] },
  { id: "weltraum", patterns: ["weltraum", "weltall", "rakete", "astronaut", "planet", "fusee", "cosmos", "galaxie", "dans l'espace"] },
  { id: "zoo", patterns: ["zoo", "zootiere", "animaux du zoo"] },
  { id: "zirkus", patterns: ["zirkus", "cirque", "clown", "akrobat", "acrobat"] },
  { id: "bauernhof", patterns: ["bauernhof", "ferme", "animaux de la ferme", "bauernhoftiere"] },
  { id: "unterwasser", patterns: ["unterwasser", "meer", "ozean", "sous-marin", "sous l'eau", "ocean", "la mer", "fische", "poissons"] },
  { id: "ritter", patterns: ["ritter", "burg", "chevalier", "chateau fort", "chateau"] },
  { id: "winter", patterns: ["winter", "schnee", "hiver", "neige"] },
  { id: "maerchenwald", patterns: ["marchen", "zauberwald", "conte", "foret enchantee", "foret magique", "fee"] },
  { id: "baustelle", patterns: ["baustelle", "bagger", "chantier", "engins"] },
];

export type ToolId = "stunde" | "arbeitsblatt" | "material" | "aktivitaeten" | "diagnose" | "bericht";

export const TOOL_LEXICON: { id: ToolId; patterns: string[] }[] = [
  { id: "bericht", patterns: ["bericht", "dokumentation", "dokumentier", "compte rendu", "compte-rendu", "rapport", "bilan ecrit", "verlaufsbericht", "elternbrief"] },
  { id: "arbeitsblatt", patterns: ["arbeitsblatt", "arbeitsblatter", "fiche", "feuille d'exercices", "feuille", "ausmalbild", "labyrinth", "punkt-zu-punkt", "relier les points"] },
  { id: "material", patterns: ["wurfel", "de moteur", "stationskarte", "memory", "domino", "urkunde", "diplome", "belohnung", "recompense", "wochenplan", "planning", "bildkarte", "cartes-images", "cartes images", "jeu de des", "wurfelspiel", "spielplan"] },
  { id: "stunde", patterns: ["stunde", "einheit", "sitzung", "stundenbild", "parcours", "seance", "atelier", "therapiestunde"] },
  { id: "diagnose", patterns: ["was ist", "qu'est-ce que", "qu'est ce que", "informationen zu", "informations sur", "anzeichen", "symptom", "signes de"] },
  { id: "aktivitaeten", patterns: ["aktivitat", "ubungen", "ideen", "spiele", "activites", "exercices", "idees", "jeux", "verbessern", "fordern", "starken", "ameliorer", "travailler", "renforcer", "developper", "favoriser"] },
];

export const WORKSHEET_LEXICON: LexEntry[] = [
  { id: "schwung", patterns: ["schwung", "graphisme", "trace", "exercices graphiques", "lignes"] },
  { id: "labyrinth", patterns: ["labyrinth"] },
  { id: "punkte", patterns: ["punkt-zu-punkt", "punkt zu punkt", "relier les points", "point a point", "points"] },
  { id: "spiegel", patterns: ["spiegel", "symmetr", "symetri", "miroir"] },
  { id: "schneiden", patterns: ["schneid", "ciseaux", "decoup"] },
  { id: "muster", patterns: ["muster", "suite logique", "completer la suite", "motifs"] },
  { id: "nachfahren", patterns: ["nachfahr", "nachspur", "repasser"] },
  { id: "konzentration", patterns: ["konzentration", "concentration"] },
  { id: "wahrnehmung", patterns: ["wahrnehmung", "perception"] },
];

export const MATERIAL_LEXICON: LexEntry[] = [
  { id: "wuerfelspiel", patterns: ["wurfelspiel", "spielplan", "jeu de des", "jeu de plateau", "plateau"] },
  { id: "wuerfel", patterns: ["wurfel", "de moteur", "des moteurs"] },
  { id: "stationen", patterns: ["station", "ateliers"] },
  { id: "memory", patterns: ["memory", "memo"] },
  { id: "domino", patterns: ["domino"] },
  { id: "urkunde", patterns: ["urkunde", "diplom"] },
  { id: "belohnung", patterns: ["belohnung", "recompense"] },
  { id: "wochenplan", patterns: ["wochenplan", "planning", "semaine"] },
  { id: "bildkarten", patterns: ["bildkarte", "cartes-images", "cartes images", "imagier"] },
];

export const PLACE_LEXICON: LexEntry[] = [
  { id: "klassenzimmer", patterns: ["klassenzimmer", "in der klasse", "im klassenraum", "en classe", "salle de classe", "dans la classe", "a l'ecole"] },
  { id: "zuhause", patterns: ["zuhause", "zu hause", "daheim", "a la maison", "chez lui", "chez elle", "a domicile"] },
  { id: "draussen", patterns: ["draussen", "im freien", "garten", "pausenhof", "dehors", "exterieur", "cour de recreation", "jardin"] },
  { id: "turnhalle", patterns: ["turnhalle", "therapieraum", "bewegungsraum", "salle de motricite", "gymnase", "salle de psychomotricite"] },
];

export const NO_MATERIAL_PATTERNS = ["ohne material", "kein material", "materialfrei", "ohne hilfsmittel", "sans materiel", "sans aucun materiel", "pas de materiel"];

export const NUMBER_WORDS: Record<string, number> = {
  zwei: 2, drei: 3, vier: 4, funf: 5, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12,
  deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12,
};

/** Trifft ein Muster als Wortanfang im normalisierten Text? */
export function hasPattern(text: string, pattern: string): boolean {
  let from = 0;
  for (;;) {
    const i = text.indexOf(pattern, from);
    if (i < 0) return false;
    const before = i === 0 ? " " : text[i - 1];
    if (!/[a-z0-9]/.test(before)) {
      // sehr kurze Muster (≤ 3 Zeichen) müssen ein ganzes Wort sein
      if (pattern.length > 3) return true;
      const after = text[i + pattern.length] ?? " ";
      if (!/[a-z0-9]/.test(after)) return true;
    }
    from = i + 1;
  }
}

export function matchAll(text: string, lexicon: LexEntry[]): string[] {
  return lexicon.filter((e) => e.patterns.some((p) => hasPattern(text, p))).map((e) => e.id);
}

export function matchFirst<T extends string>(text: string, lexicon: { id: T; patterns: string[] }[]): T | null {
  for (const e of lexicon) if (e.patterns.some((p) => hasPattern(text, p))) return e.id;
  return null;
}
