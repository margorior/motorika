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
    tagline: "Psychomotorik & Ergotherapie mit KI",
    description:
      "Motorika erstellt in wenigen Minuten Stundenbilder, Arbeitsblätter und Fördermaterial für Psychomotorik und Ergotherapie – mit kostenlosem Elternbereich.",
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
    register: "Kostenlos testen",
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
    heroCtaPro: "Profi-Bereich testen",
    heroCtaDemo: "Profi-Bereich ansehen (Demo)",
    heroCtaParents: "Übungen für Eltern",
    heroNote: "Elternbereich kostenlos und ohne Anmeldung.",
    heroCardTitle: "Psychomotorikstunde · 45 Min.",
    heroCardMeta: "6 Jahre · Einzelsetting · Dyspraxie",
    heroCardPhases: [
      { label: "Einstieg", text: "Bewegungsgeschichte „Im Dschungel“", min: 8 },
      { label: "Hauptteil", text: "Parcours mit Planungsaufgaben", min: 27 },
      { label: "Abschluss", text: "Igelball-Massage und Reflexion", min: 10 },
    ],

    spacesTitle: "Zwei Bereiche, ein Ziel: Kinder in Bewegung bringen",
    spacesText:
      "Eltern finden kostenlos alltagstaugliche Übungen. Fachkräfte planen mit KI-Unterstützung ganze Förderstunden.",
    parentsSpaceTitle: "Elternbereich",
    parentsSpaceBadge: "Kostenlos",
    parentsSpaceText:
      "Bewegungsspiele für zu Hause, Feinmotorik mit Alltagsmaterial, Konzentrations- und Entspannungsübungen – sortiert nach Alter und Förderbereich.",
    parentsSpacePoints: [
      "Ohne Anmeldung, ohne persönliche Daten",
      "Für 3- bis 8-Jährige",
      "Klare Schritt-für-Schritt-Anleitungen",
    ],
    parentsSpaceCta: "Übungen entdecken",
    proSpaceTitle: "Profi-Bereich",
    proSpaceBadge: "Abo",
    proSpaceText:
      "Für Psychomotoriker:innen und Ergotherapeut:innen: Die KI plant Stunden, gestaltet Arbeitsblätter und formuliert Berichte – Sie behalten die fachliche Entscheidung.",
    proSpacePoints: [
      "Stundenplaner mit Ablauf, Differenzierung und Beobachtung",
      "Arbeitsblätter und Material druckfertig in A4",
      "Förderziel- und Diagnose-Suche",
    ],
    proSpaceCta: "Jetzt testen",

    featuresTitle: "Was der Profi-Bereich kann",
    featuresText:
      "Schreiben Sie einfach, was Sie brauchen. Motorika erkennt das passende Werkzeug.",
    promptDemo:
      "Erstelle mir eine 45-minütige Psychomotorikstunde für ein 6-jähriges Kind mit Dyspraxie.",
    features: [
      {
        key: "stunde",
        title: "Stundenplaner",
        text: "Ziele, Material, Ablauf mit Einstieg, Hauptteil und Abschluss, Differenzierung, Varianten und Hausaufgabe.",
      },
      {
        key: "arbeitsblatt",
        title: "Arbeitsblattgenerator",
        text: "Schwungübungen, Labyrinthe, Punkt-zu-Punkt, Spiegelbilder und mehr – passend zu Thema und Alter.",
      },
      {
        key: "material",
        title: "Materialgenerator",
        text: "Bewegungswürfel, Stationskarten, Memory, Urkunden, Belohnungskarten und Wochenpläne zum Ausdrucken.",
      },
      {
        key: "foerderziele",
        title: "Förderziel-Suche",
        text: "Von „Stifthaltung verbessern“ zu Aktivitäten, Spielen, Arbeitsblättern und Beobachtungskriterien.",
      },
      {
        key: "diagnosen",
        title: "Suche nach Diagnosen",
        text: "Ideen für DCD, ADHS, Autismus oder Graphomotorik – als Anregung, nicht als Diagnose.",
      },
      {
        key: "dokumentation",
        title: "Dokumentation",
        text: "Aus Stichpunkten wird eine sachliche Beobachtung oder ein Therapiebericht – mit Kürzel statt Namen.",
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
        text: "Datenbank in Frankfurt (EU). KI-Verarbeitung auf Wunsch über AWS Bedrock in der EU.",
      },
      {
        title: "Kürzel statt Namen",
        text: "Sie arbeiten mit Pseudonymen. E-Mail-Adressen, Telefonnummern und Geburtsdaten werden vor jeder KI-Anfrage automatisch entfernt.",
      },
      {
        title: "Kein KI-Training",
        text: "Ihre Eingaben werden nicht zum Training von KI-Modellen verwendet und nicht protokolliert.",
      },
      {
        title: "Export und Löschung",
        text: "Alle Daten jederzeit als Datei exportieren oder das Konto mit allen Inhalten endgültig löschen.",
      },
    ],
    trustLink: "Mehr zum Datenschutz",

    pricingTitle: "Preise",
    pricingText: "Transparent und jederzeit kündbar.",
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
        price: "[PREIS] €",
        period: "pro Monat",
        points: [
          "Alle KI-Werkzeuge",
          "Arbeitsblätter und Material ohne Limit drucken",
          "Verlauf und Vorlagen",
          "Datenschutz-Center",
        ],
        cta: "Kostenlos testen",
        href: "/registrieren",
        highlight: true,
      },
      {
        key: "team",
        name: "Team / Schule",
        price: "[PREIS] €",
        period: "pro Monat",
        points: [
          "Mehrere Fachkräfte",
          "Gemeinsame Vorlagen (geplant)",
          "Auftragsverarbeitungsvertrag",
        ],
        cta: "Kontakt aufnehmen",
        href: "/impressum",
      },
    ],
    pricingNote: "Während der Testphase sind alle Profi-Funktionen frei zugänglich.",

    finalTitle: "Bereit für die nächste Stunde?",
    finalText: "Testen Sie den Profi-Bereich – die erste Stunde ist in wenigen Minuten geplant.",
  },

  taxonomy: {
    ageGroups: {
      "3-4": "3–4 Jahre",
      "5-6": "5–6 Jahre",
      "7-8": "7–8 Jahre",
    },
    focusAreas: {
      balance: "Balance",
      stifthaltung: "Stifthaltung",
      kraft: "Kraft",
      aufmerksamkeit: "Aufmerksamkeit",
    },
    categories: {
      bewegungsspiele: "Bewegungsspiele zu Hause",
      feinmotorik: "Feinmotorik mit Alltagsmaterial",
      grobmotorik: "Grobmotorik",
      konzentration: "Konzentrationsspiele",
      entspannung: "Entspannungsübungen",
    },
  },

  eltern: {
    title: "Übungen für zu Hause",
    intro:
      "Spielerische Bewegungs-, Feinmotorik- und Konzentrationsideen für Kinder von 3 bis 8 Jahren. Kostenlos, ohne Anmeldung und mit Material, das Sie meist schon zu Hause haben.",
    searchLabel: "Übungen durchsuchen",
    searchPlaceholder: "z. B. Wäscheklammern, Balancieren, Ruhe …",
    filterAge: "Alter",
    filterFocus: "Förderbereich",
    filterCategory: "Kategorie",
    filtersTitle: "Filter",
    showFilters: "Filter anzeigen",
    resultsCount: (n: number) =>
      n === 1 ? "1 Übung gefunden" : `${n} Übungen gefunden`,
    noResults: "Keine Übung passt zu diesen Filtern.",
    noResultsHint: "Entfernen Sie einen Filter oder versuchen Sie einen anderen Suchbegriff.",
    duration: (min: number) => `ca. ${min} Min.`,
    durationLabel: "Dauer",
    materialTitle: "Das brauchen Sie",
    stepsTitle: "So geht’s",
    variationsTitle: "Varianten",
    suitableFor: "Geeignet für",
    focusTitle: "Fördert",
    backToList: "Alle Übungen",
    noMaterial: "Kein Material nötig",
    safetyNote:
      "Bleiben Sie bei Bewegungsspielen in der Nähe und passen Sie die Übung an Ihr Kind an. Die Übungen ersetzen keine Abklärung oder Therapie. Bei Fragen zur Entwicklung Ihres Kindes wenden Sie sich an Kinderärztin, Kinderarzt oder eine Fachperson.",
    teaserTitle: "Sie arbeiten als Psychomotoriker:in oder Ergotherapeut:in?",
    teaserText:
      "Im Profi-Bereich plant Motorika ganze Förderstunden, erstellt Arbeitsblätter und formuliert Berichte – in wenigen Minuten.",
    teaserCta: "Profi-Bereich entdecken",
    related: "Ähnliche Übungen",
  },

  auth: {
    loginTitle: "Anmelden",
    loginText: "Willkommen zurück im Profi-Bereich.",
    registerTitle: "Konto erstellen",
    registerText:
      "Testen Sie alle Profi-Werkzeuge. Während der Testphase kostenlos.",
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
      dashboard: "Start",
      stunde: "Stundenplaner",
      arbeitsblatt: "Arbeitsblätter",
      material: "Material",
      foerderziele: "Förderziele",
      diagnosen: "Diagnosen",
      dokumentation: "Dokumentation",
      verlauf: "Verlauf & Vorlagen",
      datenschutz: "Datenschutz-Center",
      groupTools: "Werkzeuge",
      groupAccount: "Konto",
      more: "Mehr",
    },
    navShort: { dashboard: "Start", stunde: "Stunde", arbeitsblatt: "Blätter", material: "Material" },
    demoLabel: "Demo-Modus",
    demoBanner:
      "Demo – es wird nichts gespeichert. Ohne Datenbank gibt es keine Anmeldung und keine KI; Arbeitsblätter und Material funktionieren.",
    aiDisabledDemo:
      "Im Demo-Modus ist die KI deaktiviert. Arbeitsblätter und Material funktionieren mit Standardinhalten.",
    loadingSession: "Wird geladen …",
    aiNotConfigured:
      "Die KI ist auf dem Server noch nicht eingerichtet (Secrets der Edge Function „ai“ fehlen). Arbeitsblätter und Material funktionieren trotzdem mit Standardtexten.",
    aiNotConfiguredShort: "KI nicht eingerichtet",
    proGateTitle: "Diese Funktion gehört zum Profi-Abo",
    proGateText:
      "Mit dem Profi-Abo nutzen Sie alle KI-Werkzeuge, den Verlauf und Vorlagen.",
    proGateCta: "Abo abschließen",
    proGateSoon: "Die Bezahlung wird in Kürze freigeschaltet.",
    privacyHint:
      "Bitte keine Namen, Geburtsdaten oder Kontaktdaten eingeben. Verwenden Sie Kürzel (z. B. „K.M.“).",
    piiRemoved: (items: string) =>
      `Zum Schutz der Privatsphäre wurde vor der Anfrage entfernt: ${items}.`,
    piiTypes: {
      email: "E-Mail-Adresse",
      phone: "Telefonnummer",
      date: "Datum",
      matricule: "Matrikelnummer",
      iban: "IBAN",
      name: "möglicher Name",
    },
    rateLimited: (limit: number) =>
      `Tageslimit erreicht (${limit} KI-Anfragen). Morgen geht es weiter.`,
    usageToday: (used: number, limit: number) => `${used} von ${limit} KI-Anfragen heute`,
    aiError: "Die KI konnte gerade nicht antworten. Bitte versuchen Sie es gleich noch einmal.",
    aiRefusal: "Zu dieser Anfrage kann die KI leider keine Antwort erstellen.",
    resultDisclaimer:
      "KI-generierter Vorschlag. Bitte fachlich prüfen und an das Kind anpassen.",
    unauthorized: "Bitte melden Sie sich an.",

    dashboard: {
      greeting: (name: string) => (name ? `Hallo ${name}` : "Hallo"),
      title: "Was brauchen Sie heute?",
      text: "Beschreiben Sie Ihr Anliegen – Motorika wählt das passende Werkzeug und füllt es vor.",
      inputLabel: "Ihre Anfrage",
      inputPlaceholder:
        "z. B. Psychomotorische Stunde zum Thema Herbst für eine Gruppe von vier Kindern (5 Jahre)",
      submit: "Los geht’s",
      routing: "Passendes Werkzeug wird gewählt …",
      examplesTitle: "Beispiele",
      examples: [
        "Erstelle mir eine 45-minütige Psychomotorikstunde für ein 6-jähriges Kind mit Dyspraxie.",
        "Arbeitsblatt mit Schwungübungen zum Thema Dinosaurier.",
        "10 Übungen zur Förderung der bilateralen Koordination ohne Material.",
        "Motorikparcours für eine Gruppe von fünf Kindern.",
        "Psychomotorische Stunde passend zum Buch „Die kleine Raupe Nimmersatt“.",
      ],
      toolsTitle: "Alle Werkzeuge",
      recentTitle: "Zuletzt erstellt",
      recentEmpty: "Noch nichts erstellt. Probieren Sie ein Beispiel aus.",
      routedTo: (tool: string) => `Weitergeleitet zu: ${tool}`,
      freeResultTitle: "Ergebnis",
    },

    tools: {
      stunde: "Stundenplaner",
      arbeitsblatt: "Arbeitsblattgenerator",
      material: "Materialgenerator",
      foerderziel: "Förderziel-Suche",
      diagnose: "Diagnose-Suche",
      bericht: "Dokumentation",
      frei: "Freie Anfrage",
    },

    stunde: {
      title: "Stundenplaner",
      text: "Planen Sie eine vollständige Förderstunde mit Ablauf, Differenzierung und Beobachtungskriterien.",
      age: "Alter des Kindes / der Kinder",
      duration: "Dauer",
      setting: "Setting",
      settingIndividual: "Einzelsetting",
      settingGroup: "Gruppe",
      groupSize: "Gruppengröße",
      topic: "Diagnose oder Thema",
      topicPlaceholder: "z. B. Dyspraxie, Herbst, „Die kleine Raupe Nimmersatt“",
      goals: "Förderziele",
      goalsPlaceholder: "z. B. Gleichgewicht, Handlungsplanung, Kraftdosierung",
      discipline: "Schwerpunkt",
      disciplines: {
        psychomotorik: "Psychomotorik",
        ergotherapie: "Ergotherapie",
        beides: "Beides",
      },
      space: "Raum / Material",
      spacePlaceholder: "z. B. Turnhalle mit Bänken und Matten, Klassenzimmer",
      submit: "Stunde planen",
      sections: {
        ziele: "Ziele",
        material: "Material",
        ablauf: "Ablauf",
        einstieg: "Einstieg",
        hauptteil: "Hauptteil",
        abschluss: "Abschluss",
        differenzierung: "Differenzierung",
        leichter: "Leichter",
        schwerer: "Schwerer",
        varianten: "Varianten",
        dokumentation: "Dokumentation",
        beobachtung: "Beobachtungskriterien",
        hausaufgabe: "Hausaufgabe",
        hinweise: "Hinweise",
      },
      totalMinutes: (n: number) => `${n} Min. gesamt`,
    },

    arbeitsblatt: {
      title: "Arbeitsblattgenerator",
      text: "Die Linien und Formen werden exakt berechnet, die KI liefert Titel, Arbeitsauftrag und Thema.",
      type: "Art des Arbeitsblatts",
      age: "Alter",
      topic: "Thema",
      topicPlaceholder: "z. B. Dinosaurier, Herbst, Weltraum",
      goal: "Förderziel",
      goalPlaceholder: "z. B. Schwungvolle Linienführung, Auge-Hand-Koordination",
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
      seed: "Variante",
      newVariant: "Andere Variante",
      submit: "Arbeitsblatt erstellen",
      submitNoAI: "Standardtext verwenden",
      preview: "Vorschau (A4)",
      namePlaceholder: "Name",
      dateLabel: "Datum",
      therapistTip: "Hinweis für die Durchführung",
      editTexts: "Texte anpassen",
      fieldTitle: "Titel",
      fieldInstruction: "Arbeitsauftrag",
      save: "Im Verlauf speichern",
      prefilled: "Aus Ihrer Anfrage vorausgefüllt.",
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
      text: "Druckfertiges Material für Therapie, Klasse und Zuhause. Die KI liefert die Inhalte, das Layout ist fertig gestaltet.",
      type: "Material",
      topic: "Thema",
      topicPlaceholder: "z. B. Tiere im Wald, Zirkus, Gleichgewicht",
      age: "Alter",
      goal: "Förderziel",
      goalPlaceholder: "z. B. Grobmotorik, Ausdauer, Selbstwert",
      count: "Anzahl",
      submit: "Material erstellen",
      submitNoAI: "Standardinhalt verwenden",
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
      editTexts: "Texte anpassen",
      fieldTitle: "Titel",
    },

    foerderziele: {
      title: "Förderziel-Suche",
      text: "Geben Sie ein Förderziel ein und erhalten Sie Aktivitäten, Spiele, Arbeitsblätter, Material und eine fachliche Begründung.",
      input: "Förderziel",
      placeholder: "z. B. Stifthaltung verbessern",
      age: "Alter (optional)",
      suggestions: [
        "Stifthaltung verbessern",
        "Gleichgewicht stärken",
        "Bilaterale Koordination fördern",
        "Kraftdosierung beim Schreiben",
        "Aufmerksamkeit und Impulskontrolle",
        "Körperschema entwickeln",
      ],
      submit: "Ideen finden",
      sections: {
        aktivitaeten: "Aktivitäten",
        spiele: "Spiele",
        arbeitsblaetter: "Passende Arbeitsblätter",
        materialien: "Materialien",
        beobachtung: "Beobachtungskriterien",
        begruendung: "Fachliche Begründung",
        ansaetze: "Bezugsrahmen und Ansätze",
        unsicherheit: "Einordnung",
      },
      openGenerator: "Im Generator öffnen",
    },

    diagnosen: {
      title: "Suche nach Diagnosen",
      text: "Förderideen und Stundenideen zu häufigen Themen in Psychomotorik und Ergotherapie.",
      input: "Diagnose oder Thema",
      placeholder: "z. B. DCD, ADHS, Autismus, Graphomotorik",
      quick: {
        dcd: "DCD / Dyspraxie",
        adhs: "ADHS",
        autismus: "Autismus-Spektrum",
        graphomotorik: "Graphomotorik",
      },
      age: "Alter (optional)",
      submit: "Ideen anzeigen",
      disclaimer:
        "Diese Inhalte sind allgemeine fachliche Anregungen. Sie ersetzen weder eine Diagnose noch eine individuelle Befunderhebung durch Fachpersonen.",
      sections: {
        kurzinfo: "Kurz erklärt",
        schwerpunkte: "Förderschwerpunkte",
        uebungen: "Übungen",
        stundenideen: "Ideen für Stunden",
        foerderideen: "Förderideen für Alltag und Schule",
        hinweise: "Hinweise für die Zusammenarbeit mit Schule und Eltern",
      },
    },

    dokumentation: {
      title: "Dokumentation",
      text: "Aus Ihren Stichpunkten entsteht eine sachliche, professionelle Beobachtung oder ein Therapiebericht.",
      gdprTitle: "Datenschutz",
      gdprText:
        "Verwenden Sie nur ein Kürzel (z. B. „K.M.“), niemals den Namen. Keine Geburtsdaten, Adressen oder Schulnamen. Erkannte Kontaktdaten und Daten werden vor der KI-Anfrage automatisch entfernt. Gesundheitsdaten sind besonders geschützt (Art. 9 DSGVO) – Sie bleiben dafür verantwortlich.",
      kuerzel: "Kürzel",
      kuerzelHint: "2–6 Zeichen, z. B. K.M.",
      kuerzelInvalid: "Bitte nur ein kurzes Kürzel verwenden (2–6 Zeichen, z. B. „K.M.“).",
      age: "Alter",
      reportType: "Art des Textes",
      reportTypes: {
        beobachtung: "Beobachtung",
        verlauf: "Verlaufsbericht",
        abschluss: "Abschlussbericht",
        elterninfo: "Information für Eltern",
      },
      period: "Zeitraum / Anzahl Sitzungen",
      periodPlaceholder: "z. B. 8 Sitzungen seit September",
      notes: "Beobachtungen in Stichpunkten",
      notesPlaceholder:
        "- hält Stift im Faustgriff, Druck stark\n- Einbeinstand rechts 3 s, links 1 s\n- arbeitet gern mit, ermüdet nach 15 Min.",
      submit: "Text formulieren",
      empfehlungen: "Empfehlungen",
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
        "Konto und gespeicherte Ergebnisse: Supabase, Rechenzentrum Frankfurt (EU), geschützt durch Row Level Security.",
        "KI-Anfragen: laufen über eine Supabase Edge Function in Frankfurt. Vorher werden Kontaktdaten und Daten automatisch entfernt; das Modell erhält keinen Namen – je nach Einrichtung Claude über AWS Bedrock (Frankfurt) oder über die Anthropic API. Keine Nutzung zum Training, keine Protokollierung der Inhalte.",
        "Keine Cookies: Die Anmeldung und Ihre Sprachwahl werden im lokalen Speicher Ihres Browsers gehalten (technisch notwendig bzw. von Ihnen gewünscht). Keine Analyse, keine Werbung.",
        "Als Fachkraft sind Sie Verantwortliche:r für die Daten Ihrer Klient:innen; Motorika verarbeitet sie in Ihrem Auftrag.",
      ],
      providerLabel: "KI-Verarbeitung",
      providerValue: "Supabase Edge Function, Frankfurt (eu-central-1)",
      retentionTitle: "Aufbewahrungsdauer",
      retentionText:
        "Gespeicherte Ergebnisse werden nach dieser Zeit automatisch gelöscht. Vorlagen sind ausgenommen.",
      retentionOptions: { 30: "30 Tage", 90: "90 Tage", 365: "365 Tage" },
      retentionSave: "Speichern",
      retentionSaved: "Aufbewahrungsdauer gespeichert.",
      exportTitle: "Daten exportieren (Art. 20 DSGVO)",
      exportText:
        "Laden Sie alle Daten Ihres Kontos als JSON-Datei herunter: Profil, Einwilligungen und gespeicherte Ergebnisse.",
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
        "Ihr Konto, Ihr Profil, Ihre Einwilligungsnachweise und alle gespeicherten Ergebnisse wurden endgültig entfernt.",
      planLabel: "Ihr Tarif",
      version: "Version",
      plans: { free: "Basis", pro: "Profi" } as Record<string, string>,
      testPhase: "Testphase: alle Funktionen freigeschaltet",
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
type Widen<T> = T extends string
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
