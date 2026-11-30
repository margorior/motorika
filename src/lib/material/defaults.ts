import type { Locale } from "@/lib/i18n";
import { guessMotif, isMotifKey, type MotifKey } from "@/lib/motifs";
import { illuSchema, type IlluSpec, type MaterialContentMap, type MaterialDoc, type MaterialType } from "./types";

// Standardinhalte auf Deutsch und Französisch (Ersatz, falls die Bibliothek
// nicht genug Übungen liefert) und Normalisierung, damit kein Layout bricht.

/** Empfohlene Anzahl Elemente je Materialart (Layout). */
export const MATERIAL_COUNTS: Record<MaterialType, number> = {
  wuerfel: 6,
  stationen: 4,
  urkunde: 1,
  belohnung: 8,
  wochenplan: 5,
  memory: 8,
  bildkarten: 12,
  domino: 10,
  wuerfelspiel: 20,
};

/** Erlaubte Spannen, auf die normalizeMaterial kürzt bzw. auffüllt. */
const LIMITS: Record<MaterialType, { min: number; max: number }> = {
  wuerfel: { min: 6, max: 6 },
  stationen: { min: 1, max: 12 },
  urkunde: { min: 1, max: 1 },
  belohnung: { min: 8, max: 8 },
  wochenplan: { min: 3, max: 6 },
  memory: { min: 6, max: 10 },
  bildkarten: { min: 6, max: 24 },
  domino: { min: 6, max: 12 },
  wuerfelspiel: { min: 12, max: 24 },
};

function withTopic(base: string, topic?: string): string {
  const t = topic?.trim();
  return t ? `${base}: ${t}` : base;
}

type Builders = { [K in MaterialType]: (topic?: string) => MaterialContentMap[K] };

const BUILDERS_DE: Builders = {
  wuerfel: (topic) => ({
    title: withTopic("Bewegungswürfel", topic),
    faces: [
      { text: "Hüpfe 5-mal wie ein Hase", motif: "rabbit" },
      { text: "Balanciere 10 Sekunden auf einem Bein", motif: "bird" },
      { text: "Krabble wie eine Schildkröte bis zur Wand", motif: "turtle" },
      { text: "Strecke dich ganz groß wie ein Baum", motif: "tree" },
      { text: "Schleiche ganz leise wie eine Katze", motif: "cat" },
      { text: "Wirf einen Ball hoch und fange ihn 5-mal", motif: "ball" },
    ],
  }),

  stationen: (topic) => ({
    title: withTopic("Bewegungsparcours", topic),
    stations: [
      {
        title: "Balancierweg",
        instruction:
          "Balanciere vorwärts über das Seil. Halte die Arme zur Seite wie ein Seiltänzer. Zurück gehst du rückwärts.",
        material: "Springseil oder Klebeband am Boden",
        motif: "feather",
      },
      {
        title: "Tunnel",
        instruction:
          "Krieche durch den Tunnel, ohne die Wände zu berühren. Danach krabbelst du rückwärts wieder heraus.",
        material: "Krabbeltunnel oder Tisch mit Decke",
        motif: "snail",
      },
      {
        title: "Zielwerfen",
        instruction:
          "Wirf 5 Säckchen in den Reifen – abwechselnd mit rechts und links. Jeder Treffer ist ein Punkt.",
        material: "5 Sandsäckchen, 1 Reifen",
        motif: "ball",
      },
      {
        title: "Froschsprünge",
        instruction:
          "Springe mit beiden Beinen von Reifen zu Reifen. Lande leise und weich wie ein Frosch.",
        material: "4–5 Reifen oder Teppichfliesen",
        motif: "footprints",
      },
    ],
  }),

  urkunde: (topic) => ({
    title: "Urkunde",
    achievement: topic?.trim() ? `${topic.trim()}-Profi` : "Bewegungs-Profi",
    text: "hat toll mitgemacht, gut balanciert, mutig Neues ausprobiert und nie aufgegeben.",
    motif: guessMotif(topic, "star"),
  }),

  belohnung: () => ({
    title: "Belohnungskarten",
    cards: [
      { text: "Super gemacht!", motif: "star" },
      { text: "Nicht aufgegeben!", motif: "mountain" },
      { text: "Toll balanciert!", motif: "feather" },
      { text: "Starke Leistung!", motif: "rocket" },
      { text: "Sehr konzentriert!", motif: "puzzle" },
      { text: "Gut zusammengearbeitet!", motif: "heart" },
      { text: "Mutig ausprobiert!", motif: "crown" },
      { text: "Schön entspannt!", motif: "moon" },
    ],
  }),

  wochenplan: (topic) => ({
    title: withTopic("Mein Bewegungs-Wochenplan", topic),
    intro:
      "Kreuze jeden Tag an, welche Übung du gemacht hast. Am Ende der Woche schauen wir gemeinsam darauf.",
    rows: [
      {
        exercise: "Einbeinstand",
        detail: "3-mal pro Bein so lange stehen, wie du kannst. Zähle laut mit.",
        motif: "bird",
      },
      {
        exercise: "Wäscheklammer-Spiel",
        detail: "10 Klammern an den Rand einer Schachtel stecken – mit Daumen und Zeigefinger.",
        motif: "puzzle",
      },
      {
        exercise: "Tierlauf",
        detail: "Einmal durch die Wohnung: als Bär, als Hase und als Krebs.",
        motif: "rabbit",
      },
      {
        exercise: "Knetkugeln",
        detail: "5 kleine Kugeln aus Knete rollen – nur mit den Fingerspitzen.",
        motif: "egg",
      },
      {
        exercise: "Ruhepause",
        detail: "2 Minuten auf dem Rücken liegen und den Bauch beim Atmen beobachten.",
        motif: "moon",
      },
    ],
  }),

  memory: (topic) => ({
    title: withTopic("Tier-Bewegungsmemory", topic),
    rule: "Findest du ein Paar, machst du die Bewegung des Tieres nach.",
    pairs: [
      { label: "Hase: hüpfen", motif: "rabbit" },
      { label: "Katze: schleichen", motif: "cat" },
      { label: "Hund: rennen", motif: "dog" },
      { label: "Fisch: schwimmen", motif: "fish" },
      { label: "Vogel: fliegen", motif: "bird" },
      { label: "Schildkröte: krabbeln", motif: "turtle" },
      { label: "Schnecke: kriechen", motif: "snail" },
      { label: "Eichhörnchen: klettern", motif: "squirrel" },
    ],
  }),

  bildkarten: (topic) => ({
    title: withTopic("Bewegungs-Bildkarten", topic),
    cards: [
      { word: "hüpfen", motif: "rabbit" },
      { word: "schleichen", motif: "cat" },
      { word: "kriechen", motif: "snail" },
      { word: "fliegen", motif: "bird" },
      { word: "schwimmen", motif: "fish" },
      { word: "krabbeln", motif: "turtle" },
      { word: "strecken", motif: "tree" },
      { word: "rollen", motif: "ball" },
      { word: "balancieren", motif: "feather" },
      { word: "stampfen", motif: "panda" },
      { word: "kreiseln", motif: "sun" },
      { word: "springen", motif: "rocket" },
    ],
  }),

  domino: (topic) => ({
    title: withTopic("Bilder-Domino", topic),
    items: [
      { word: "Sonne", motif: "sun" },
      { word: "Mond", motif: "moon" },
      { word: "Stern", motif: "star" },
      { word: "Wolke", motif: "cloud" },
      { word: "Baum", motif: "tree" },
      { word: "Blume", motif: "flower" },
      { word: "Apfel", motif: "apple" },
      { word: "Fisch", motif: "fish" },
      { word: "Haus", motif: "house" },
      { word: "Ball", motif: "ball" },
    ],
  }),

  wuerfelspiel: (topic) => ({
    title: withTopic("Bewegungs-Würfelspiel", topic),
    rules: [
      "Würfelt reihum und zieht eure Spielfigur vor.",
      "Wer auf ein Feld kommt, macht die Bewegung – alle anderen dürfen mitmachen.",
      "Wer zuerst im Ziel ist, sucht die nächste Bewegung für alle aus.",
    ],
    fields: [
      { text: "3-mal hüpfen", motif: "rabbit" },
      { text: "Auf einem Bein stehen, bis 5 zählen", motif: "bird" },
      { text: "Weiter so!", motif: "star" },
      { text: "Wie ein Bär stampfen", motif: "panda" },
      { text: "2 Felder vor", motif: "rocket" },
      { text: "5 Hampelmänner", motif: "sun" },
      { text: "Ganz leise schleichen", motif: "cat" },
      { text: "Einmal aussetzen", motif: "moon" },
      { text: "Arme groß kreisen lassen", motif: "ball" },
      { text: "Wie ein Frosch springen", motif: "footprints" },
      { text: "Weiter so!", motif: "star" },
      { text: "Auf Zehenspitzen bis 10 zählen", motif: "feather" },
      { text: "1 Feld zurück", motif: "snail" },
      { text: "Wie ein Käfer auf dem Rücken strampeln", motif: "bug" },
      { text: "Tief ein- und ausatmen", motif: "cloud" },
      { text: "Weiter so!", motif: "star" },
      { text: "Groß wie ein Baum strecken", motif: "tree" },
      { text: "Noch einmal würfeln", motif: "gift" },
      { text: "3-mal in die Hände klatschen", motif: "music" },
      { text: "3 Schritte rückwärts gehen", motif: "footprints" },
    ],
  }),
};

/** Französische Typografie: geschütztes Leerzeichen vor dem Doppelpunkt. */
function withTopicFr(base: string, topic?: string): string {
  const t = topic?.trim();
  return t ? `${base} : ${t}` : base;
}

/** Contenus par défaut en français. */
const BUILDERS_FR: Builders = {
  wuerfel: (topic) => ({
    title: withTopicFr("Dé moteur", topic),
    faces: [
      { text: "Saute 5 fois comme un lapin", motif: "rabbit" },
      { text: "Tiens 10 secondes sur un pied", motif: "bird" },
      { text: "Marche à quatre pattes comme une tortue", motif: "turtle" },
      { text: "Étire-toi très grand comme un arbre", motif: "tree" },
      { text: "Avance tout doucement comme un chat", motif: "cat" },
      { text: "Lance le ballon en l’air et rattrape-le 5 fois", motif: "ball" },
    ],
  }),

  stationen: (topic) => ({
    title: withTopicFr("Parcours moteur", topic),
    stations: [
      {
        title: "Chemin d’équilibre",
        instruction:
          "Avance en équilibre sur la corde, les bras écartés comme un funambule. Reviens en marchant à reculons.",
        material: "Corde à sauter ou ruban adhésif au sol",
        motif: "feather",
      },
      {
        title: "Tunnel",
        instruction:
          "Passe dans le tunnel sans toucher les parois. Ressors ensuite à reculons, à quatre pattes.",
        material: "Tunnel ou table recouverte d’une couverture",
        motif: "snail",
      },
      {
        title: "Lancer de précision",
        instruction:
          "Lance 5 sacs lestés dans le cerceau, en alternant main droite et main gauche. Chaque réussite rapporte un point.",
        material: "5 sacs lestés, 1 cerceau",
        motif: "ball",
      },
      {
        title: "Sauts de grenouille",
        instruction:
          "Saute à pieds joints de cerceau en cerceau. Atterris en douceur, sans bruit, comme une grenouille.",
        material: "4 à 5 cerceaux ou dalles de moquette",
        motif: "footprints",
      },
    ],
  }),

  urkunde: (topic) => ({
    title: "Diplôme",
    achievement: topic?.trim() ? `Champion·ne : ${topic.trim()}` : "As du mouvement",
    text: "a participé avec enthousiasme, a gardé l’équilibre, a osé essayer de nouvelles choses et n’a jamais abandonné.",
    motif: guessMotif(topic, "star"),
  }),

  belohnung: () => ({
    title: "Cartes de récompense",
    cards: [
      { text: "Bravo, super travail !", motif: "star" },
      { text: "Tu n’as pas abandonné !", motif: "mountain" },
      { text: "Bravo, quel bel équilibre !", motif: "feather" },
      { text: "Quelle belle performance !", motif: "rocket" },
      { text: "Très bien concentré·e !", motif: "puzzle" },
      { text: "Belle coopération !", motif: "heart" },
      { text: "Tu as osé essayer !", motif: "crown" },
      { text: "Bien détendu·e !", motif: "moon" },
    ],
  }),

  wochenplan: (topic) => ({
    title: withTopicFr("Mon planning de mouvement", topic),
    intro:
      "Coche chaque jour l’exercice que tu as fait. À la fin de la semaine, nous regarderons ton planning ensemble.",
    rows: [
      {
        exercise: "Tenir sur un pied",
        detail: "3 fois par jambe, aussi longtemps que possible. Compte à voix haute.",
        motif: "bird",
      },
      {
        exercise: "Jeu des pinces à linge",
        detail: "Accroche 10 pinces au bord d’une boîte, avec le pouce et l’index.",
        motif: "puzzle",
      },
      {
        exercise: "Promenade des animaux",
        detail: "Traverse l’appartement en ours, en lapin, puis en crabe.",
        motif: "rabbit",
      },
      {
        exercise: "Boules de pâte à modeler",
        detail: "Roule 5 petites boules de pâte à modeler du bout des doigts.",
        motif: "egg",
      },
      {
        exercise: "Pause calme",
        detail: "Allongé·e sur le dos 2 minutes, observe ton ventre qui respire.",
        motif: "moon",
      },
    ],
  }),

  memory: (topic) => ({
    title: withTopicFr("Memory des animaux en mouvement", topic),
    rule: "Quand tu trouves une paire, imite le mouvement de l’animal.",
    pairs: [
      { label: "Lapin : sauter", motif: "rabbit" },
      { label: "Chat : se faufiler", motif: "cat" },
      { label: "Chien : courir", motif: "dog" },
      { label: "Poisson : nager", motif: "fish" },
      { label: "Oiseau : voler", motif: "bird" },
      { label: "Tortue : ramper", motif: "turtle" },
      { label: "Escargot : glisser", motif: "snail" },
      { label: "Écureuil : grimper", motif: "squirrel" },
    ],
  }),

  bildkarten: (topic) => ({
    title: withTopicFr("Cartes-images du mouvement", topic),
    cards: [
      { word: "sauter", motif: "rabbit" },
      { word: "se faufiler", motif: "cat" },
      { word: "ramper", motif: "snail" },
      { word: "voler", motif: "bird" },
      { word: "nager", motif: "fish" },
      { word: "à quatre pattes", motif: "turtle" },
      { word: "s’étirer", motif: "tree" },
      { word: "rouler", motif: "ball" },
      { word: "garder l’équilibre", motif: "feather" },
      { word: "taper des pieds", motif: "panda" },
      { word: "tourner", motif: "sun" },
      { word: "bondir", motif: "rocket" },
    ],
  }),

  domino: (topic) => ({
    title: withTopicFr("Domino des images", topic),
    items: [
      { word: "Soleil", motif: "sun" },
      { word: "Lune", motif: "moon" },
      { word: "Étoile", motif: "star" },
      { word: "Nuage", motif: "cloud" },
      { word: "Arbre", motif: "tree" },
      { word: "Fleur", motif: "flower" },
      { word: "Pomme", motif: "apple" },
      { word: "Poisson", motif: "fish" },
      { word: "Maison", motif: "house" },
      { word: "Ballon", motif: "ball" },
    ],
  }),

  wuerfelspiel: (topic) => ({
    title: withTopicFr("Jeu de dé moteur", topic),
    rules: [
      "Lancez le dé à tour de rôle et avancez votre pion.",
      "Celui qui arrive sur une case fait le mouvement – les autres peuvent le faire aussi.",
      "Le premier arrivé choisit le prochain mouvement pour tout le monde.",
    ],
    fields: [
      { text: "Sauter 3 fois", motif: "rabbit" },
      { text: "Sur un pied jusqu’à 5", motif: "bird" },
      { text: "Continue comme ça !", motif: "star" },
      { text: "Marcher comme un ours", motif: "panda" },
      { text: "Avance de 2 cases", motif: "rocket" },
      { text: "5 sauts en étoile", motif: "sun" },
      { text: "Marcher tout doucement", motif: "cat" },
      { text: "Passe un tour", motif: "moon" },
      { text: "Grands cercles de bras", motif: "ball" },
      { text: "Sauter comme une grenouille", motif: "footprints" },
      { text: "Continue comme ça !", motif: "star" },
      { text: "Pointe des pieds jusqu’à 10", motif: "feather" },
      { text: "Recule d’une case", motif: "snail" },
      { text: "Gigoter comme un scarabée", motif: "bug" },
      { text: "Respirer profondément", motif: "cloud" },
      { text: "Continue comme ça !", motif: "star" },
      { text: "S’étirer comme un arbre", motif: "tree" },
      { text: "Relance le dé", motif: "gift" },
      { text: "Taper 3 fois des mains", motif: "music" },
      { text: "3 pas en arrière", motif: "footprints" },
    ],
  }),
};

function buildersFor(lang: Locale): Builders {
  return lang === "fr" ? BUILDERS_FR : BUILDERS_DE;
}

/** Vollständiger Standardinhalt für eine Materialart in der gewählten Sprache. */
export function defaultMaterial(type: MaterialType, topic?: string, lang: Locale = "de"): MaterialDoc {
  return { type, content: buildersFor(lang)[type](topic) } as MaterialDoc;
}

// --- Normalisierung --------------------------------------------------------

function clean(s: unknown, fallback: string): string {
  const v = typeof s === "string" ? s.replace(/\s+/g, " ").trim() : "";
  return v || fallback;
}

function motifOr(m: unknown, fallback: MotifKey): MotifKey {
  return isMotifKey(m) ? m : fallback;
}

/** Gültige Zeichnungs-Spezifikation oder undefined. */
function illuOr(v: unknown): IlluSpec | undefined {
  const p = illuSchema.safeParse(v);
  return p.success ? p.data : undefined;
}

/**
 * Kürzt bzw. füllt eine Liste auf [min, max] auf. Aufgefüllt wird mit
 * Standardelementen, deren Schlüssel noch nicht vorkommt.
 */
function fitList<T>(
  items: readonly T[] | undefined,
  defaults: readonly T[],
  min: number,
  max: number,
  key: (item: T) => string,
): T[] {
  const out = (items ?? []).slice(0, max);
  if (out.length >= min) return out;
  const seen = new Set(out.map((i) => key(i).toLowerCase()));
  for (const d of defaults) {
    if (out.length >= min) break;
    if (!seen.has(key(d).toLowerCase())) {
      out.push(d);
      seen.add(key(d).toLowerCase());
    }
  }
  // Notfalls Standardelemente wiederholen
  let i = 0;
  while (out.length < min && defaults.length > 0) {
    out.push(defaults[i % defaults.length]);
    i++;
  }
  return out;
}

/**
 * Macht gespeicherte oder erzeugte Inhalte layoutsicher: leere Texte ersetzen, Motive
 * prüfen, Anzahl auf die erlaubte Spanne bringen (z. B. genau 6 Würfelseiten).
 */
export function normalizeMaterial(doc: MaterialDoc, lang: Locale = "de"): MaterialDoc {
  const lim = LIMITS[doc.type];
  const builders = buildersFor(lang);
  switch (doc.type) {
    case "wuerfel": {
      const d = builders.wuerfel();
      const faces = (doc.content.faces ?? [])
        .map((f, i) => ({
          text: clean(f?.text, ""),
          motif: motifOr(f?.motif, d.faces[i % 6].motif),
          illu: illuOr(f?.illu),
        }))
        .filter((f) => f.text);
      return {
        type: "wuerfel",
        content: {
          title: clean(doc.content.title, d.title),
          faces: fitList(faces, d.faces, lim.min, lim.max, (f) => f.text),
        },
      };
    }
    case "stationen": {
      const d = builders.stationen();
      const stations = (doc.content.stations ?? [])
        .map((s, i) => ({
          title: clean(s?.title, `${i + 1}`),
          instruction: clean(s?.instruction, ""),
          material: clean(s?.material, "–"),
          motif: motifOr(s?.motif, "star"),
          illu: illuOr(s?.illu),
        }))
        .filter((s) => s.instruction);
      return {
        type: "stationen",
        content: {
          title: clean(doc.content.title, d.title),
          stations: fitList(stations, d.stations, lim.min, lim.max, (s) => s.title),
        },
      };
    }
    case "urkunde": {
      const d = builders.urkunde();
      return {
        type: "urkunde",
        content: {
          title: clean(doc.content.title, d.title),
          achievement: clean(doc.content.achievement, d.achievement),
          text: clean(doc.content.text, d.text),
          motif: motifOr(doc.content.motif, d.motif),
        },
      };
    }
    case "belohnung": {
      const d = builders.belohnung();
      const cards = (doc.content.cards ?? [])
        .map((c) => ({ text: clean(c?.text, ""), motif: motifOr(c?.motif, "star") }))
        .filter((c) => c.text);
      return {
        type: "belohnung",
        content: {
          title: clean(doc.content.title, d.title),
          cards: fitList(cards, d.cards, lim.min, lim.max, (c) => c.text),
        },
      };
    }
    case "wochenplan": {
      const d = builders.wochenplan();
      const rows = (doc.content.rows ?? [])
        .map((row) => ({
          exercise: clean(row?.exercise, ""),
          detail: clean(row?.detail, ""),
          motif: motifOr(row?.motif, "star"),
          illu: illuOr(row?.illu),
        }))
        .filter((row) => row.exercise);
      return {
        type: "wochenplan",
        content: {
          title: clean(doc.content.title, d.title),
          intro: clean(doc.content.intro, d.intro),
          rows: fitList(rows, d.rows, lim.min, lim.max, (row) => row.exercise),
        },
      };
    }
    case "memory": {
      const d = builders.memory();
      const pairs = (doc.content.pairs ?? [])
        .map((p) => ({ label: clean(p?.label, ""), motif: motifOr(p?.motif, "star"), illu: illuOr(p?.illu) }))
        .filter((p) => p.label);
      return {
        type: "memory",
        content: {
          title: clean(doc.content.title, d.title),
          rule: clean(doc.content.rule, d.rule),
          pairs: fitList(pairs, d.pairs, lim.min, lim.max, (p) => p.label),
        },
      };
    }
    case "bildkarten": {
      const d = builders.bildkarten();
      const cards = (doc.content.cards ?? [])
        .map((c) => ({ word: clean(c?.word, ""), motif: motifOr(c?.motif, "star"), illu: illuOr(c?.illu) }))
        .filter((c) => c.word);
      return {
        type: "bildkarten",
        content: {
          title: clean(doc.content.title, d.title),
          cards: fitList(cards, d.cards, lim.min, lim.max, (c) => c.word),
        },
      };
    }
    case "domino": {
      const d = builders.domino();
      const items = (doc.content.items ?? [])
        .map((it) => ({ word: clean(it?.word, ""), motif: motifOr(it?.motif, "star"), illu: illuOr(it?.illu) }))
        .filter((it) => it.word);
      return {
        type: "domino",
        content: {
          title: clean(doc.content.title, d.title),
          items: fitList(items, d.items, lim.min, lim.max, (it) => it.word),
        },
      };
    }
    case "wuerfelspiel": {
      const d = builders.wuerfelspiel();
      const fields = (doc.content.fields ?? [])
        .map((f) => ({ text: clean(f?.text, ""), motif: motifOr(f?.motif, "star"), illu: illuOr(f?.illu) }))
        .filter((f) => f.text);
      const rules = (doc.content.rules ?? [])
        .map((rule) => clean(rule, ""))
        .filter(Boolean)
        .slice(0, 4);
      return {
        type: "wuerfelspiel",
        content: {
          title: clean(doc.content.title, d.title),
          rules: rules.length > 0 ? rules : d.rules,
          // Felder dürfen sich wiederholen („Weiter so!“) – Schlüssel = Position
          fields: fitList(fields, d.fields, lim.min, lim.max, (f) => `${f.text}`),
        },
      };
    }
  }
}
