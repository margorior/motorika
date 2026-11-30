import { defineModule } from "../module";

// Texte des Materialgenerators (Inhalte aus der Übungsbibliothek).
export const materialText = defineModule(
  {
    pageText:
      "Druckfertiges Material aus der Übungsbibliothek – mit den Zeichnungen der Übungen, passend zu Alter, Profil und Thema.",
    theme: "Thema",
    themeAuto: "Überrasch mich",
    goals: "Förderziele",
    goalsHint: "Optional, höchstens 3. Bestimmen, welche Übungen auf Würfel, Karten und Spielplan kommen.",
    suggested: "Passt zum Profil",
    fromSession: "Aus der vorgeschlagenen Stunde übernommen.",
    profileApplied: (k: string) => `Vorbelegt aus dem Profil „${k}“`,
    options: "Gestaltung",
    typeHints: {
      wuerfel: "6 kurze Übungen mit Zeichnung – ausschneiden, falten, kleben.",
      stationen: "Die Stationen der zusammengestellten Stunde als Karten.",
      urkunde: "Urkunde passend zum Thema, Name wird von Hand eingetragen.",
      belohnung: "8 Belohnungskarten zum Thema.",
      wochenplan: "Die Übungen für zu Hause zum Abhaken.",
      memory: "8 Paare mit Übungszeichnungen.",
      bildkarten: "12 Bildkarten mit Übungszeichnungen.",
      domino: "Domino: Übungsname und Zeichnung zuordnen.",
      wuerfelspiel: "Spielplan mit Übungsfeldern und Aktionsfeldern.",
    },
    memoryTitle: "Bewegungs-Memory",
    memoryRule: "Findet ihr ein Paar, machen alle die Übung auf der Karte.",
  },
  {
    pageText:
      "Du matériel prêt à imprimer, issu de la bibliothèque d'exercices – avec les dessins des exercices, adapté à l'âge, au profil et au thème.",
    theme: "Thème",
    themeAuto: "Surprends-moi",
    goals: "Objectifs",
    goalsHint: "Facultatif, 3 au maximum. Déterminent les exercices placés sur le dé, les cartes et le plateau.",
    suggested: "Adapté au profil",
    fromSession: "Repris de la séance proposée.",
    profileApplied: (k: string) => `Prérempli à partir du profil «\u00a0${k}\u00a0»`,
    options: "Mise en page",
    typeHints: {
      wuerfel: "6 exercices courts avec dessin – à découper, plier et coller.",
      stationen: "Les ateliers de la séance composée, sous forme de cartes.",
      urkunde: "Diplôme assorti au thème, le prénom s'écrit à la main.",
      belohnung: "8 cartes de récompense sur le thème.",
      wochenplan: "Les exercices à faire à la maison, à cocher.",
      memory: "8 paires avec les dessins des exercices.",
      bildkarten: "12 cartes-images avec les dessins des exercices.",
      domino: "Domino\u00a0: associer le nom de l'exercice et son dessin.",
      wuerfelspiel: "Plateau de jeu avec cases d'exercices et cases d'action.",
    },
    memoryTitle: "Memory du mouvement",
    memoryRule: "Quand une paire est trouvée, tout le monde fait l'exercice de la carte.",
  },
);
