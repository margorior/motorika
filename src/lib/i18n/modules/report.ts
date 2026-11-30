import { defineModule } from "../module";

// Texte des Berichts aus Bausteinen (Stand + Entwicklung je Förderbereich).
export const reportText = defineModule(
  {
    pageText:
      "Wählen Sie je Förderbereich Stand und Entwicklung – der Text entsteht aus geprüften Formulierungen und bleibt bearbeitbar.",
    gdprTitle: "Datenschutz",
    gdprText:
      "Verwenden Sie nur ein Kürzel (z. B. „K.M.“), niemals den Namen. Keine Geburtsdaten, Adressen oder Schulnamen in den Notizen. Erkannte Kontaktdaten und Daten werden vor dem Speichern automatisch entfernt. Gesundheitsdaten sind besonders geschützt (Art. 9 DSGVO).",
    kuerzelOptional: "Ohne Kürzel steht im Text „das Kind“.",
    domains: "Förderbereiche",
    domainsHint: (max: number) => `Höchstens ${max}. Aus dem Profil vorausgewählt, wenn eines gewählt ist.`,
    domainsLimit: (max: number) => `Es können höchstens ${max} Bereiche gewählt werden.`,
    level: "Stand",
    levels: { erreicht: "Erreicht", teilweise: "Teilweise", noch_nicht: "Noch nicht" },
    evolution: "Entwicklung",
    evolutions: { none: "Keine Angabe", verbessert: "Verbessert", stabil: "Stabil", rueckschritt: "Rückschritt" },
    note: "Notiz",
    notePlaceholder: "z. B. Einbeinstand rechts 5 s",
    audience: "Fassung für",
    audiences: { team: "Fachteam", eltern: "Eltern" },
    submit: "Text erstellen",
    variant: "Andere Formulierung",
    textLabel: "Text (bearbeitbar)",
    textHint: "Ihre Änderungen bleiben erhalten, bis Sie den Text neu erstellen.",
    emptyDomains: "Wählen Sie mindestens einen Förderbereich.",
    recommendations: "Empfehlungen",
    reportTitle: { team: "Entwicklungsbericht", eltern: "Information für die Eltern" },
    save: "Im Verlauf speichern",
    piiOnSave: (items: string) => `Beim Speichern wird zum Schutz der Privatsphäre entfernt: ${items}.`,
    removeDomain: (d: string) => `${d} entfernen`,
  },
  {
    pageText:
      "Pour chaque domaine, choisissez le niveau et l'évolution\u00a0: le texte est composé de formulations vérifiées et reste modifiable.",
    gdprTitle: "Protection des données",
    gdprText:
      "Utilisez uniquement des initiales (p. ex. «\u00a0K.M.\u00a0»), jamais le nom. Pas de dates de naissance, d'adresses ni de noms d'école dans les notes. Les coordonnées et dates détectées sont retirées automatiquement avant l'enregistrement. Les données de santé sont particulièrement protégées (art.\u00a09 RGPD).",
    kuerzelOptional: "Sans initiales, le texte parle de «\u00a0l'enfant\u00a0».",
    domains: "Domaines",
    domainsHint: (max: number) => `${max} au maximum. Présélectionnés à partir du profil, s'il y en a un.`,
    domainsLimit: (max: number) => `Vous pouvez choisir ${max} domaines au maximum.`,
    level: "Niveau",
    levels: { erreicht: "Atteint", teilweise: "En partie", noch_nicht: "Pas encore" },
    evolution: "Évolution",
    evolutions: { none: "Non précisé", verbessert: "En progrès", stabil: "Stable", rueckschritt: "En recul" },
    note: "Note",
    notePlaceholder: "p. ex. appui unipodal droit 5 s",
    audience: "Version pour",
    audiences: { team: "l'équipe", eltern: "les parents" },
    submit: "Rédiger le texte",
    variant: "Autre formulation",
    textLabel: "Texte (modifiable)",
    textHint: "Vos modifications sont conservées jusqu'à ce que vous rédigiez à nouveau le texte.",
    emptyDomains: "Choisissez au moins un domaine.",
    recommendations: "Recommandations",
    reportTitle: { team: "Compte rendu d'évolution", eltern: "Information aux parents" },
    save: "Enregistrer dans l'historique",
    piiOnSave: (items: string) =>
      `Pour protéger la vie privée, ces éléments seront retirés à l'enregistrement\u00a0: ${items}.`,
    removeDomain: (d: string) => `Retirer ${d}`,
  },
);
