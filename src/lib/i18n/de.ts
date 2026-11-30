// Deutsche Oberflächentexte. Alle sichtbaren UI-Texte gehören hierher, damit
// später FR / LB / EN als weitere Dateien mit derselben Struktur ergänzt
// werden können (siehe src/lib/i18n/index.ts).

export const de = {
  meta: {
    htmlLang: "de",
    locale: "de-LU",
    aiLanguage: "Deutsch",
  },

  brand: {
    name: "Motorika",
    tagline: "Psychomotorik & Ergotherapie – Übungen, Stunden, Material",
    description:
      "Motorika stellt in wenigen Minuten Förderstunden, Arbeitsblätter und Material aus einer Bibliothek illustrierter Übungen zusammen – für Psychomotorik und Ergotherapie, mit kostenlosem Elternbereich.",
    logoAlt: "Motorika – Startseite",
  },

  common: {
    loading: "Wird geladen …",
    generating: "Wird erstellt …",
    generate: "Erstellen",
    regenerate: "Neu erstellen",
    print: "Drucken",
    save: "Speichern",
    saved: "Gespeichert",
    savedToHistory: "Im Verlauf gespeichert",
    delete: "Löschen",
    cancel: "Abbrechen",
    back: "Zurück",
    close: "Schließen",
    open: "Öffnen",
    optional: "optional",
    minutes: "Min.",
    minutesLong: "Minuten",
    years: "Jahre",
    yearsShort: "J.",
    all: "Alle",
    reset: "Zurücksetzen",
    search: "Suchen",
    menu: "Menü",
    skipToContent: "Zum Inhalt springen",
    copy: "Kopieren",
    copied: "Kopiert",
    yes: "Ja",
    no: "Nein",
    or: "oder",
    unknownError: "Etwas ist schiefgelaufen. Bitte versuche es erneut.",
    notFoundTitle: "Seite nicht gefunden",
    notFoundText: "Diese Seite gibt es nicht (mehr).",
    toHome: "Zur Startseite",
  },

  nav: {
    eltern: "Für Eltern",
    profi: "Für Fachkräfte",
    features: "Funktionen",
    pricing: "Preise",
    trust: "Datenschutz",
    login: "Anmelden",
    register: "Kostenlos registrieren",
    demo: "Demo ansehen",
    toApp: "Zum Profi-Bereich",
    impressum: "Impressum",
    datenschutz: "Datenschutzerklärung",
    mainNav: "Hauptnavigation",
    footerNav: "Rechtliches",
  },

  footer: {
    claim:
      "Für Psychomotoriker:innen, Ergotherapeut:innen und Eltern in Luxemburg und darüber hinaus.",
    rights: "Alle Rechte vorbehalten.",
    noTracking: "Keine Tracker, keine Cookies.",
    disclaimer:
      "Motorika ersetzt keine Diagnose und keine Therapie durch Fachpersonen.",
  },

  landing: {
    heroEyebrow: "Psychomotorik · Ergotherapie · Schule",
    illustrationAlt: "Psychomotorik-Raum mit Turnmatte, Balancierbank, Ball, Reifen und Sprossenwand",
    heroTitle: "Vorbereitung in Minuten statt Stunden.",
    heroText:
      "Motorika erstellt Stundenbilder, Arbeitsblätter und Fördermaterial für Psychomotorik und Ergotherapie – praxisnah, druckfertig und datenschutzfreundlich auf Servern in der EU.",
    heroCtaPro: "Kostenloses Konto erstellen",
    heroCtaDemo: "Profi-Bereich ansehen (Demo)",
    heroCtaParents: "Übungen für Eltern",
    heroNote: "Kostenlos für Therapeut:innen · Elternbereich ohne Anmeldung.",
    heroCardTitle: "Psychomotorikstunde · 45 Min.",
    heroCardMeta: "6 Jahre · Einzelsetting · Dyspraxie",
    heroCardPhases: [
      { label: "Einstieg", text: "Bewegungsgeschichte „Im Dschungel“", min: 8 },
      { label: "Hauptteil", text: "Parcours mit Planungsaufgaben", min: 27 },
      { label: "Abschluss", text: "Igelball-Massage und Reflexion", min: 10 },
    ],

    spacesTitle: "Zwei Bereiche, ein Ziel: Kinder in Bewegung bringen",
    spacesText:
      "Eltern finden kostenlos alltagstaugliche Übungen. Fachkräfte planen mit dem Motorika-Assistenten ganze Förderstunden – aus einer geprüften Übungsbibliothek.",
    parentsSpaceTitle: "Elternbereich",
    parentsSpaceBadge: "Kostenlos",
    parentsSpaceText:
      "Bewegungsspiele für zu Hause, Feinmotorik mit Alltagsmaterial, Konzentrations- und Entspannungsübungen – sortiert nach Alter und Förderbereich.",
    parentsSpacePoints: [
        "Ohne Anmeldung, ohne persönliche Daten",
        "Für 3- bis 12-Jährige, mit Zeichnungen",
        "Klare Schritt-für-Schritt-Anleitungen",
      ],
    parentsSpaceCta: "Übungen entdecken",
    proSpaceTitle: "Profi-Bereich",
    proSpaceBadge: "Abo",
    proSpaceText:
      "Für Psychomotoriker:innen und Ergotherapeut:innen: Sie beschreiben das Kind in einem kurzen Profil, der Motorika-Assistent schlägt Übungen, eine Stunde, Arbeitsblätter, Material und Berichtsbausteine vor – Sie behalten die fachliche Entscheidung.",
    proSpacePoints: [
        "Kinderprofil in 8 Schritten – ohne Freitext",
        "129 illustrierte Übungen mit Anpassungen je Problem",
        "Arbeitsblätter, Material und Berichte druckfertig",
      ],
    proSpaceCta: "Jetzt testen",

    featuresTitle: "Was der Profi-Bereich kann",
    featuresText:
      "Ein Kinderprofil statt langer Beschreibungen: Alter, Probleme, Ziele und Rahmen anklicken – der Rest ist vorbereitet.",
    promptDemo:
      "Profil: 6 Jahre · DCD · Gleichgewicht, Handlungsplanung · 45 Min.",
    features: [
      {
        key: "profil",
        title: "Kinderprofil & Stunde",
        text: "Alter, Probleme, Ziele, Besonderheiten und Rahmen wählen – Vorschlag mit Übungen, Stunde in drei Phasen, Varianten und Hausaufgabe.",
      },
      {
        key: "arbeitsblatt",
        title: "Arbeitsblattgenerator",
        text: "Schwungübungen, Labyrinthe, Punkt-zu-Punkt, Spiegelbilder und mehr – passend zu Thema und Alter.",
      },
      {
        key: "material",
        title: "Materialgenerator",
        text: "Bewegungswürfel, Stationskarten, Memory, Urkunden, Belohnungskarten und Wochenpläne – mit den Zeichnungen der Übungen.",
      },
      {
        key: "bibliothek",
        title: "Übungsbibliothek",
        text: "129 illustrierte Übungen mit Ablauf, Differenzierung, Sicherheit und Anpassungen je Problem.",
      },
      {
        key: "suche",
        title: "Suche nach Problem",
        text: "Von DCD, ADHS oder Stifthaltung zu Aktivitäten, Spielen, Arbeitsblättern und Material – als Anregung, nicht als Diagnose.",
      },
      {
        key: "dokumentation",
        title: "Berichte",
        text: "Stand und Entwicklung je Förderbereich anklicken – daraus entsteht ein sachlicher Text für Team oder Eltern, mit Kürzel statt Namen.",
      },
    ],
    bridgeTitle: "Psychomotorik und Ergotherapie verbunden",
    bridgeText:
      "Motorika denkt beide Disziplinen zusammen und bleibt nah an der Praxis in Schule und Maison Relais: kurze Wege, wenig Material, klare Beobachtungskriterien.",

    trustTitle: "Datenschutz von Anfang an",
    trustText:
      "Daten über Kinder sind besonders schützenswert. Deshalb ist Motorika so gebaut, dass Sie möglichst wenige davon brauchen.",
    trustPoints: [
      {
        title: "Server in der EU",
        text: "Konto und gespeicherte Daten liegen in Frankfurt (EU). Vorschläge entstehen direkt in Ihrem Browser – nichts wird an Dritte gesendet.",
      },
      {
        title: "Kürzel statt Namen",
        text: "Sie arbeiten mit Initialen. E-Mail-Adressen, Telefonnummern und Geburtsdaten werden vor dem Speichern automatisch entfernt.",
      },
      {
        title: "Keine externen Dienste",
        text: "Keine Tracker, keine Cookies, keine Werbung. Die Übungsbibliothek ist Teil der App.",
      },
      {
        title: "Export und Löschung",
        text: "Alle Daten jederzeit als Datei exportieren oder das Konto mit allen Inhalten endgültig löschen.",
      },
    ],
    trustLink: "Mehr zum Datenschutz",

    pricingTitle: "Preise",
    pricingText: "Für Therapeut:innen in der Startphase kostenlos – ohne Kreditkarte.",
    pricingPlans: [
      {
        key: "eltern",
        name: "Eltern",
        price: "0 €",
        period: "für immer",
        points: [
          "Kompletter Übungskatalog",
          "Filter nach Alter und Förderbereich",
          "Keine Anmeldung nötig",
        ],
        cta: "Übungen ansehen",
        href: "/eltern",
      },
      {
        key: "pro",
        name: "Profi",
        price: "0 €",
        period: "in der Startphase",
        points: [
          "Alle Werkzeuge des Motorika-Assistenten",
          "Arbeitsblätter und Material ohne Limit drucken",
          "Verlauf und Vorlagen",
          "Datenschutz-Center",
        ],
        cta: "Kostenlos registrieren",
        href: "/registrieren",
        highlight: true,
      },
      {
        key: "team",
        name: "Team / Schule",
        price: "Auf Anfrage",
        period: "",
        points: [
          "Mehrere Fachkräfte",
          "Gemeinsame Vorlagen (geplant)",
          "Auftragsverarbeitungsvertrag",
        ],
        cta: "Kontakt aufnehmen",
        href: "/impressum",
      },
    ],
    pricingNote: "In der Startphase sind alle Profi-Funktionen kostenlos. Sollte sich das ändern, informieren wir Sie rechtzeitig vorher – es entstehen keine automatischen Kosten.",

    finalTitle: "Bereit für die nächste Stunde?",
    finalText: "Erstellen Sie Ihr kostenloses Konto – die erste Stunde ist in wenigen Minuten geplant.",
    heroCardChips: [
        "Anpassungen bei DCD",
        "Beobachtung",
        "Hausaufgabe",
      ],
  },

  eltern: {
    teaserTitle: "Sie arbeiten als Psychomotoriker:in oder Ergotherapeut:in?",
    teaserText:
      "Im Profi-Bereich plant Motorika ganze Förderstunden, erstellt Arbeitsblätter und formuliert Berichte – in wenigen Minuten.",
    teaserCta: "Profi-Bereich entdecken",
  },

  auth: {
    loginTitle: "Anmelden",
    loginText: "Willkommen zurück im Profi-Bereich.",
    registerTitle: "Konto erstellen",
    registerText:
      "Kostenlos für Psychomotoriker:innen und Ergotherapeut:innen – alle Profi-Werkzeuge, ohne Kreditkarte.",
    email: "E-Mail-Adresse",
    password: "Passwort",
    passwordHint: "Mindestens 10 Zeichen.",
    displayName: "Anzeigename",
    displayNameHint: "Wie sollen wir Sie ansprechen? (optional)",
    profession: "Beruf",
    professions: {
      psychomotorik: "Psychomotorik",
      ergotherapie: "Ergotherapie",
      andere: "Andere",
    },
    consentPrivacyPrefix: "Ich habe die ",
    consentPrivacyLink: "Datenschutzerklärung",
    consentPrivacySuffix: " gelesen und akzeptiere sie.",
    consentNoNames:
      "Ich gebe keine Namen von Kindern oder andere identifizierende Daten ein, sondern arbeite mit Kürzeln.",
    consentRequired: "Bitte bestätigen Sie beide Punkte.",
    submitLogin: "Anmelden",
    submitRegister: "Konto erstellen",
    magicLinkTitle: "Ohne Passwort anmelden",
    magicLinkText: "Wir senden Ihnen einen einmaligen Anmeldelink.",
    submitMagicLink: "Anmeldelink senden",
    magicLinkSent:
      "Falls ein Konto zu dieser Adresse existiert, ist der Anmeldelink unterwegs. Bitte prüfen Sie Ihr Postfach.",
    registerSuccess:
      "Fast geschafft! Bitte bestätigen Sie Ihre E-Mail-Adresse über den Link, den wir Ihnen gesendet haben.",
    noAccount: "Noch kein Konto?",
    haveAccount: "Schon registriert?",
    toRegister: "Konto erstellen",
    toLogin: "Anmelden",
    logout: "Abmelden",
    errors: {
      invalidCredentials: "E-Mail-Adresse oder Passwort ist falsch.",
      emailNotConfirmed: "Bitte bestätigen Sie zuerst Ihre E-Mail-Adresse.",
      weakPassword: "Das Passwort ist zu kurz (mindestens 10 Zeichen).",
      invalidEmail: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      userExists: "Zu dieser E-Mail-Adresse gibt es bereits ein Konto.",
      rateLimited: "Zu viele Versuche. Bitte warten Sie einen Moment.",
      callbackFailed: "Der Link ist ungültig oder abgelaufen. Bitte fordern Sie einen neuen an.",
      generic: "Das hat nicht geklappt. Bitte versuchen Sie es erneut.",
    },
    notConfiguredTitle: "Demo-Version: Anmeldung nicht verfügbar",
    notConfiguredText:
      "Diese Version läuft ohne Datenbank. Sie können den Profi-Bereich trotzdem als Demo ansehen – Arbeitsblätter und Material funktionieren, gespeichert wird nichts.",
    openDemo: "Demo öffnen",
    checking: "Anmeldung wird geprüft …",
    secureNote:
      "Ihre Anmeldung wird nur im lokalen Speicher Ihres Browsers gehalten (technisch notwendig, keine Cookies).",
  },

  app: {
    areaName: "Profi-Bereich",
    nav: {
      dashboard: "Meine Kinder",
      kinder: "Kinder",
      werkzeuge: "Freie Werkzeuge",
      profil: "Kinderprofil",
      arbeitsblatt: "Arbeitsblätter",
      material: "Material",
      bibliothek: "Bibliothek",
      suche: "Suche nach Problem",
      dokumentation: "Berichte",
      verlauf: "Verlauf & Vorlagen",
      datenschutz: "Datenschutz-Center",
      groupTools: "Arbeitsbereich",
      groupAccount: "Konto",
      more: "Mehr",
    },
    navShort: { kinder: "Kinder", bibliothek: "Bibliothek", werkzeuge: "Werkzeuge" },
    demoLabel: "Demo-Modus",
    demoBanner:
      "Demo – ohne Anmeldung. Kinderprofile werden nur in diesem Browser gespeichert, der Verlauf ist deaktiviert.",
    loadingSession: "Wird geladen …",
    proGateTitle: "Diese Funktion gehört zum Profi-Abo",
    proGateText:
      "Mit dem Profi-Abo nutzen Sie alle Werkzeuge, den Verlauf und Vorlagen.",
    proGateCta: "Abo abschließen",
    proGateSoon: "Die Bezahlung wird in Kürze freigeschaltet.",
    privacyHint:
      "Bitte keine Namen, Geburtsdaten oder Kontaktdaten eingeben. Verwenden Sie Kürzel (z. B. „K.M.“).",
    piiRemoved: (items: string) =>
      `Zum Schutz der Privatsphäre wurde vor dem Speichern entfernt: ${items}.`,
    piiTypes: {
      email: "E-Mail-Adresse",
      phone: "Telefonnummer",
      date: "Datum",
      matricule: "Matrikelnummer",
      iban: "IBAN",
      name: "möglicher Name",
    },
    unauthorized: "Bitte melden Sie sich an.",

    dashboard: {
      greeting: (name: string) => (name ? `Hallo ${name}` : "Hallo"),
      title: "Womit beginnen wir heute?",
      text: "Füllen Sie ein Kinderprofil aus – der Motorika-Assistent schlägt passende Übungen, eine Stunde, Arbeitsblätter, Material und Hausaufgaben vor.",
      toolsTitle: "Alle Werkzeuge",
      recentTitle: "Zuletzt gespeichert",
      recentEmpty: "Noch nichts gespeichert. Beginnen Sie mit einem Kinderprofil.",
    },

    tools: {
      stunde: "Förderstunde",
      arbeitsblatt: "Arbeitsblatt",
      material: "Material",
      foerderziel: "Förderziel-Suche",
      diagnose: "Diagnose-Suche",
      bericht: "Bericht",
      frei: "Freie Anfrage",
    },

    arbeitsblatt: {
      title: "Arbeitsblattgenerator",
      type: "Art des Arbeitsblatts",
      age: "Alter",
      difficulty: "Schwierigkeit",
      difficulties: { 1: "Leicht", 2: "Mittel", 3: "Schwer" },
      color: "Farbe",
      colorBw: "Schwarz-Weiß",
      colorColor: "Farbe",
      lines: "Schreiblinien",
      linesOn: "Mit Schreiblinie",
      linesOff: "Ohne",
      font: "Schrift",
      fonts: {
        andika: "Andika",
        druck: "Druckschrift",
        grundschrift: "Grundschrift-ähnlich",
      },
      newVariant: "Andere Variante",
      preview: "Vorschau (A4)",
      namePlaceholder: "Name",
      dateLabel: "Datum",
      therapistTip: "Hinweis für die Durchführung",
      editTexts: "Texte anpassen",
      fieldTitle: "Titel",
      fieldInstruction: "Arbeitsauftrag",
      save: "Im Verlauf speichern",
      types: {
        schwung: "Schwungübungen",
        schneiden: "Schneideübungen",
        punkte: "Punkt-zu-Punkt",
        labyrinth: "Labyrinth",
        muster: "Muster fortsetzen",
        spiegel: "Spiegelbilder",
        nachfahren: "Linien nachfahren",
        wahrnehmung: "Visuelle Wahrnehmung",
        konzentration: "Konzentrationsblatt",
      },
    },

    material: {
      title: "Materialgenerator",
      type: "Material",
      age: "Alter",
      preview: "Vorschau (A4)",
      cutHint: "Entlang der gestrichelten Linien ausschneiden.",
      glueHint: "Laschen falten und kleben.",
      types: {
        bildkarten: "Bildkarten",
        wuerfel: "Bewegungswürfel",
        stationen: "Stationskarten",
        memory: "Memory",
        domino: "Domino",
        wuerfelspiel: "Würfelspiel",
        urkunde: "Urkunde",
        belohnung: "Belohnungskarten",
        wochenplan: "Wochenplan",
      },
      urkundeFor: "für",
      urkundeDate: "Datum",
      urkundeSignature: "Unterschrift",
      wochenplanDays: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
      wochenplanExercise: "Übung",
      station: "Station",
      start: "Start",
      goal_: "Ziel",
      labels: {
        backside: "Rückseite",
        liked: "Das hat mir gefallen:",
        rules: "Spielregeln",
        materialLabel: "Material",
        glueTab: "kleben",
        cutLegend: "schneiden",
        foldLegend: "falten",
        week: "Woche",
        stamps: "Sammle 5 Stempel",
        diceTitle: "Bewegungswürfel",
      },
      save: "Im Verlauf speichern",
      newVariant: "Andere Variante",
    },

    dokumentation: {
      title: "Berichte",
      kuerzel: "Kürzel",
      kuerzelHint: "2–6 Zeichen, z. B. K.M.",
      kuerzelInvalid: "Bitte nur ein kurzes Kürzel verwenden (2–6 Zeichen, z. B. „K.M.“).",
      copyText: "Text kopieren",
    },

    verlauf: {
      title: "Verlauf & Vorlagen",
      text: "Ihre gespeicherten Ergebnisse. Vorlagen werden nicht automatisch gelöscht.",
      filterAll: "Alle",
      filterTemplates: "Nur Vorlagen",
      empty: "Noch keine Einträge.",
      template: "Vorlage",
      markTemplate: "Als Vorlage merken",
      unmarkTemplate: "Vorlage entfernen",
      deleteConfirm: "Diesen Eintrag endgültig löschen?",
      expires: (date: string) => `Wird am ${date} automatisch gelöscht`,
      neverExpires: "Wird nicht automatisch gelöscht",
      created: (date: string) => `Erstellt am ${date}`,
      openTool: "Erneut im Werkzeug öffnen",
      notFound: "Eintrag nicht gefunden.",
      loadError: "Die Einträge konnten nicht geladen werden.",
      demoEmpty: "Im Demo-Modus wird nichts gespeichert.",
    },

    datenschutz: {
      title: "Datenschutz-Center",
      text: "Hier behalten Sie die Kontrolle über Ihre Daten.",
      whereTitle: "Wo und wie Ihre Daten verarbeitet werden",
      whereItems: [
        "Webseite: statisch über GitHub Pages ausgeliefert (GitHub Inc., USA). Dabei verarbeitet GitHub technisch Ihre IP-Adresse; die Webseite selbst speichert nichts.",
        "Konto, gespeicherte Ergebnisse und Kinderprofile: Supabase, Rechenzentrum Frankfurt (EU), geschützt durch Row Level Security – nur Sie sehen Ihre Daten.",
        "Vorschläge, Arbeitsblätter, Material und Berichte berechnet der Motorika-Assistent direkt in Ihrem Browser aus der eingebauten Übungsbibliothek. Es werden keine Inhalte an Dritte gesendet.",
        "Kinderprofile sind pseudonymisiert (nur Kürzel, keine Namen) und werden nur gespeichert, wenn Sie es ausdrücklich wählen. Nach der Aufbewahrungsdauer ohne Nutzung werden sie automatisch gelöscht.",
        "Keine Cookies: Die Anmeldung und Ihre Sprachwahl werden im lokalen Speicher Ihres Browsers gehalten (technisch notwendig bzw. von Ihnen gewünscht). Keine Analyse, keine Werbung.",
        "Als Fachkraft sind Sie Verantwortliche:r für die Daten Ihrer Klient:innen; Motorika verarbeitet sie in Ihrem Auftrag.",
      ],
      providerLabel: "Berechnung der Vorschläge",
      providerValue: "Im Browser – keine Übermittlung an Dritte",
      retentionTitle: "Aufbewahrungsdauer",
      retentionText:
        "Gespeicherte Ergebnisse werden nach dieser Zeit automatisch gelöscht, Kinderprofile nach dieser Zeit ohne Nutzung. Vorlagen sind ausgenommen.",
      retentionOptions: { 30: "30 Tage", 90: "90 Tage", 365: "365 Tage" },
      retentionSave: "Speichern",
      retentionSaved: "Aufbewahrungsdauer gespeichert.",
      exportTitle: "Daten exportieren (Art. 20 DSGVO)",
      exportText:
        "Laden Sie alle Daten Ihres Kontos als JSON-Datei herunter: Profil, Einwilligungen, gespeicherte Ergebnisse und Kinderprofile.",
      exportButton: "Export herunterladen",
      consentsTitle: "Ihre Einwilligungen",
      consentsEmpty: "Keine Einträge.",
      consentKinds: {
        privacy_policy: "Datenschutzerklärung akzeptiert",
        no_child_identifiers: "Keine identifizierenden Kinderdaten",
      } as Record<string, string>,
      deleteTitle: "Konto löschen (Art. 17 DSGVO)",
      deleteText:
        "Ihr Konto und alle gespeicherten Inhalte werden sofort und endgültig gelöscht. Das kann nicht rückgängig gemacht werden.",
      deleteConfirmLabel: (word: string) => `Zur Bestätigung „${word}“ eingeben`,
      deleteWord: "LÖSCHEN",
      deleteButton: "Konto endgültig löschen",
      demoDisabled: "Im Demo-Modus gibt es kein Konto und keine gespeicherten Daten.",
      exportError: "Der Export ist fehlgeschlagen. Bitte versuchen Sie es erneut.",
      deleteMismatch: "Bitte geben Sie das Bestätigungswort exakt ein.",
      deleted: "Ihr Konto wurde gelöscht.",
      deletedText:
        "Ihr Konto, Ihr Profil, Ihre Einwilligungsnachweise, Kinderprofile und alle gespeicherten Ergebnisse wurden endgültig entfernt.",
      planLabel: "Ihr Tarif",
      version: "Version",
      plans: { free: "Basis", pro: "Profi" } as Record<string, string>,
      testPhase: "Kostenlos in der Startphase – alle Funktionen freigeschaltet",
    },
  },

  print: {
    footer: "Erstellt mit Motorika",
  },

  legal: {
    asOf: "Stand:",
    datePlaceholder: "[DATUM]",
  },

  language: {
    label: "Sprache",
    switchTo: "Sprache wechseln",
    names: { de: "Deutsch", fr: "Français" },
    short: { de: "DE", fr: "FR" },
  },
} as const;

// Wörterbuch-Typ ohne Literal-Typen: Jede weitere Sprache (fr.ts, …) muss
// exakt dieselben Schlüssel haben, darf aber andere Texte enthalten.
export type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends (...args: infer A) => infer R
        ? (...args: A) => Widen<R>
        : T extends ReadonlyArray<infer U>
          ? ReadonlyArray<Widen<U>>
          : T extends object
            ? { readonly [K in keyof T]: Widen<T[K]> }
            : T;

export type Dictionary = Widen<typeof de>;
