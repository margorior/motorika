import { defineModule } from "../module";

// Gemeinsame Texte des Motorika-Assistenten (Animation, Profilauswahl).
export const assistantText = defineModule(
  {
    name: "Motorika-Assistent",
    thinking: "Der Motorika-Assistent stellt zusammen …",
    steps: ["Profil verstehen", "Übungen auswählen", "Zusammenstellen"],
    picker: {
      label: "Von einem gespeicherten Profil starten",
      none: "– Ohne Profil –",
      empty: "Noch keine gespeicherten Profile.",
      loading: "Profile werden geladen …",
      age: (n: number) => `${n} J.`,
      applied: (p: string) => `Profil ${p} übernommen.`,
    },
  },
  {
    name: "l'assistant Motorika",
    thinking: "L'assistant Motorika prépare votre proposition…",
    steps: ["Comprendre le profil", "Choisir les exercices", "Assembler"],
    picker: {
      label: "Partir d'un profil enregistré",
      none: "– Sans profil –",
      empty: "Aucun profil enregistré pour l'instant.",
      loading: "Chargement des profils…",
      age: (n: number) => `${n} ans`,
      applied: (p: string) => `Profil ${p} appliqué.`,
    },
  },
);
