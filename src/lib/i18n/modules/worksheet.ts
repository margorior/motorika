import { defineModule } from "../module";

// Texte des Arbeitsblattgenerators (ohne Freitext-Eingabe).
export const worksheetText = defineModule(
  {
    pageText:
      "Exakt berechnete Linien und Formen. Titel und Arbeitsauftrag ergeben sich aus Blattart und Thema – Sie wählen nur aus.",
    theme: "Thema",
    themeNone: "Ohne Thema",
    suggested: "Passt zum Profil",
    typeGoal: "Förderziel dieser Blattart",
    profileApplied: (k: string) => `Vorbelegt aus dem Profil „${k}“`,
    options: "Gestaltung",
  },
  {
    pageText:
      "Lignes et formes calculées avec précision. Le titre et la consigne découlent du type de fiche et du thème\u00a0: il vous suffit de choisir.",
    theme: "Thème",
    themeNone: "Sans thème",
    suggested: "Adapté au profil",
    typeGoal: "Objectif de ce type de fiche",
    profileApplied: (k: string) => `Prérempli à partir du profil «\u00a0${k}\u00a0»`,
    options: "Mise en page",
  },
);
