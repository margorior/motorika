// GENERIERT aus src/lib/motifs.ts – nicht von Hand ändern.
// Aktualisieren: node scripts/sync-edge-shared.mjs

// Feste Liste von Motiven, aus denen die KI für Arbeitsblätter und Material
// wählt. Die Zeichnung ist deterministisch (src/components/motif.tsx).

export const MOTIF_KEYS = [
  "dino",
  "fish",
  "bird",
  "rabbit",
  "turtle",
  "snail",
  "bug",
  "cat",
  "dog",
  "squirrel",
  "panda",
  "worm",
  "flower",
  "tree",
  "leaf",
  "sun",
  "moon",
  "star",
  "cloud",
  "rainbow",
  "snowflake",
  "umbrella",
  "mountain",
  "rocket",
  "car",
  "bus",
  "ship",
  "bike",
  "apple",
  "carrot",
  "cherry",
  "cake",
  "gift",
  "balloon",
  "heart",
  "crown",
  "music",
  "ball",
  "house",
  "castle",
  "tent",
  "footprints",
  "feather",
  "shell",
  "egg",
  "puzzle",
] as const;

export type MotifKey = (typeof MOTIF_KEYS)[number];

export function isMotifKey(v: unknown): v is MotifKey {
  return typeof v === "string" && (MOTIF_KEYS as readonly string[]).includes(v);
}

/**
 * Ganze französische Wörter (mit optionaler Pluralendung) als RegExp.
 * Wortgrenzen über \p{L}, damit z. B. „mer“ nicht in „Sommer“ oder „chat“
 * nicht in „château“ greift.
 */
function frWords(...words: string[]): RegExp {
  return new RegExp(`(?:^|[^\\p{L}])(?:${words.join("|")})(?=$|[^\\p{L}])`, "u");
}

/** Französische Stichworte → Motiv (werden vor den deutschen geprüft). */
const FR_TABLE: Array<[RegExp, MotifKey]> = [
  [frWords("dinos?", "dinosaures?"), "dino"],
  [frWords("poissons?", "mer", "mers", "océans?", "aquariums?"), "fish"],
  [frWords("oiseaux?", "oiseau"), "bird"],
  [frWords("lapins?", "pâques"), "rabbit"],
  [frWords("tortues?"), "turtle"],
  [frWords("escargots?"), "snail"],
  [frWords("insectes?", "coccinelles?", "chenilles?"), "bug"],
  [frWords("chats?", "chatons?"), "cat"],
  [frWords("chiens?"), "dog"],
  [frWords("écureuils?", "forêts?"), "squirrel"],
  [frWords("pandas?", "zoos?"), "panda"],
  [frWords("vers? de terre"), "worm"],
  [frWords("fleurs?", "printemps", "jardins?"), "flower"],
  [frWords("arbres?"), "tree"],
  [frWords("automne", "feuilles?"), "leaf"],
  [frWords("soleil", "été"), "sun"],
  [frWords("lunes?", "nuits?", "sommeil", "dormir"), "moon"],
  [frWords("étoiles?"), "star"],
  [frWords("nuages?", "météo"), "cloud"],
  [frWords("arcs?-en-ciel"), "rainbow"],
  [frWords("hiver", "neige", "flocons?"), "snowflake"],
  [frWords("pluie", "parapluies?"), "umbrella"],
  [frWords("montagnes?"), "mountain"],
  [frWords("espace", "fusées?", "planètes?", "astronautes?", "cosmos"), "rocket"],
  [frWords("voitures?", "circulation"), "car"],
  [frWords("bus"), "bus"],
  [frWords("bateaux?", "pirates?"), "ship"],
  [frWords("vélos?", "bicyclettes?"), "bike"],
  [frWords("pommes?", "fruits?"), "apple"],
  [frWords("carottes?", "légumes?"), "carrot"],
  [frWords("cerises?"), "cherry"],
  [frWords("anniversaires?", "gâteaux?"), "cake"],
  [frWords("cadeaux?", "noël"), "gift"],
  [frWords("ballons?", "fêtes?", "cirques?"), "balloon"],
  [frWords("cœurs?", "coeurs?", "amis?", "amies?", "amitié", "amour"), "heart"],
  [frWords("rois?", "reines?", "princes?", "princesses?", "couronnes?", "chevaliers?"), "crown"],
  [frWords("musiques?", "danses?", "chansons?"), "music"],
  [frWords("sports?", "gym", "gymnastique"), "ball"],
  [frWords("maisons?", "familles?"), "house"],
  [frWords("châteaux?", "chateaux?"), "castle"],
  [frWords("tentes?", "camping"), "tent"],
  [frWords("pieds?", "traces?"), "footprints"],
  [frWords("plumes?"), "feather"],
  [frWords("coquillages?", "plages?"), "shell"],
  [frWords("œufs?", "oeufs?"), "egg"],
  [frWords("puzzles?", "devinettes?", "énigmes?"), "puzzle"],
];

/** Deutsche und französische Stichworte → Motiv, für Standardinhalte ohne KI. */
export function guessMotif(text: string | undefined, fallback: MotifKey = "star"): MotifKey {
  const s = (text ?? "").toLowerCase();
  for (const [re, key] of FR_TABLE) if (re.test(s)) return key;
  const table: Array<[RegExp, MotifKey]> = [
    [/dino|saurier/, "dino"],
    [/fisch|meer|ozean|wasser/, "fish"],
    [/vogel|vögel/, "bird"],
    [/hase|kaninchen|ostern/, "rabbit"],
    [/schildkröte/, "turtle"],
    [/schnecke/, "snail"],
    [/käfer|insekt|raupe|marienkäfer/, "bug"],
    [/katze/, "cat"],
    [/hund/, "dog"],
    [/eichhörnchen|wald/, "squirrel"],
    [/panda|zoo/, "panda"],
    [/wurm/, "worm"],
    [/blume|frühling|garten/, "flower"],
    [/baum|bäume/, "tree"],
    [/herbst|blatt|blätter/, "leaf"],
    [/sonne|sommer/, "sun"],
    [/mond|nacht|schlaf/, "moon"],
    [/stern/, "star"],
    [/wolke|wetter/, "cloud"],
    [/regenbogen/, "rainbow"],
    [/winter|schnee/, "snowflake"],
    [/regen/, "umbrella"],
    [/berg/, "mountain"],
    [/weltraum|rakete|planet|astronaut/, "rocket"],
    [/auto|verkehr/, "car"],
    [/bus/, "bus"],
    [/schiff|pirat|boot/, "ship"],
    [/fahrrad|rad/, "bike"],
    [/apfel|obst/, "apple"],
    [/karotte|möhre|gemüse/, "carrot"],
    [/kirsche/, "cherry"],
    [/geburtstag|kuchen|torte/, "cake"],
    [/geschenk|weihnacht/, "gift"],
    [/ballon|fest|party|zirkus/, "balloon"],
    [/herz|freund|liebe/, "heart"],
    [/könig|prinz|krone|ritter/, "crown"],
    [/musik|lied|tanz/, "music"],
    [/ball|sport|turnen/, "ball"],
    [/haus|zuhause|familie/, "house"],
    [/burg|schloss/, "castle"],
    [/zelt|camping/, "tent"],
    [/fuß|füße|spur/, "footprints"],
    [/feder/, "feather"],
    [/muschel|strand/, "shell"],
    [/ei\b|eier/, "egg"],
    [/puzzle|rätsel/, "puzzle"],
  ];
  for (const [re, key] of table) if (re.test(s)) return key;
  return fallback;
}
