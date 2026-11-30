import type { Dictionary } from "./de";

// Textes français de l’interface. Même structure que de.ts : le type
// `Dictionary` impose exactement les mêmes clés.

export const fr: Dictionary = {
  meta: {
    htmlLang: "fr",
    locale: "fr-LU",
    aiLanguage: "Französisch",
  },

  brand: {
    name: "Motorika",
    tagline: "Psychomotricité & ergothérapie – exercices, séances, matériel",
    description:
      "Motorika compose en quelques minutes des séances, des fiches et du matériel à partir d’une bibliothèque d’exercices illustrés – pour la psychomotricité et l’ergothérapie, avec un espace parents gratuit.",
    logoAlt: "Motorika – Accueil",
  },

  common: {
    loading: "Chargement …",
    generating: "Création en cours …",
    generate: "Créer",
    regenerate: "Recréer",
    print: "Imprimer",
    save: "Enregistrer",
    saved: "Enregistré",
    savedToHistory: "Enregistré dans l’historique",
    delete: "Supprimer",
    cancel: "Annuler",
    back: "Retour",
    close: "Fermer",
    open: "Ouvrir",
    optional: "facultatif",
    minutes: "min",
    minutesLong: "minutes",
    years: "ans",
    yearsShort: "a.",
    all: "Tous",
    reset: "Réinitialiser",
    search: "Rechercher",
    menu: "Menu",
    skipToContent: "Aller au contenu",
    copy: "Copier",
    copied: "Copié",
    yes: "Oui",
    no: "Non",
    or: "ou",
    unknownError: "Une erreur s’est produite. Veuillez réessayer.",
    notFoundTitle: "Page introuvable",
    notFoundText: "Cette page n’existe pas (ou plus).",
    toHome: "Retour à l’accueil",
  },

  nav: {
    eltern: "Pour les parents",
    profi: "Pour les professionnels",
    features: "Fonctionnalités",
    pricing: "Tarifs",
    trust: "Confidentialité",
    login: "Se connecter",
    register: "Inscription gratuite",
    demo: "Voir la démo",
    toApp: "Vers l’espace pro",
    impressum: "Mentions légales",
    datenschutz: "Politique de confidentialité",
    mainNav: "Navigation principale",
    footerNav: "Informations légales",
  },

  footer: {
    claim:
      "Pour les psychomotriciens, les ergothérapeutes et les parents, au Luxembourg et au-delà.",
    rights: "Tous droits réservés.",
    noTracking: "Aucun traceur, aucun cookie.",
    disclaimer:
      "Motorika ne remplace ni un diagnostic ni une prise en charge par des professionnels.",
  },

  landing: {
    heroEyebrow: "Psychomotricité · Ergothérapie · École",
    illustrationAlt: "Salle de psychomotricité avec tapis de gym, banc d’équilibre, ballon, cerceaux et espalier",
    heroTitle: "Préparer en quelques minutes, pas en quelques heures.",
    heroText:
      "Motorika prépare des plans de séance, des fiches d’exercices et du matériel pour la psychomotricité et l’ergothérapie – concrets, prêts à imprimer et respectueux de la vie privée, sur des serveurs situés dans l’UE.",
    heroCtaPro: "Créer un compte gratuit",
    heroCtaDemo: "Découvrir l’espace pro (démo)",
    heroCtaParents: "Exercices pour les parents",
    heroNote: "Gratuit pour les thérapeutes · espace parents sans inscription.",
    heroCardTitle: "Séance de psychomotricité · 45 min",
    heroCardMeta: "6 ans · Séance individuelle · Dyspraxie",
    heroCardPhases: [
      { label: "Mise en route", text: "Histoire motrice «\u00a0Dans la jungle\u00a0»", min: 8 },
      { label: "Corps de séance", text: "Parcours avec tâches de planification", min: 27 },
      { label: "Retour au calme", text: "Massage à la balle à picots et échange", min: 10 },
    ],

    spacesTitle: "Deux espaces, un objectif\u00a0: faire bouger les enfants",
    spacesText:
      "Les parents trouvent gratuitement des exercices faciles à faire au quotidien. Les professionnels préparent des séances complètes avec l’assistant Motorika, à partir d’une bibliothèque d’exercices vérifiés.",
    parentsSpaceTitle: "Espace parents",
    parentsSpaceBadge: "Gratuit",
    parentsSpaceText:
      "Jeux de mouvement à la maison, motricité fine avec du matériel du quotidien, exercices de concentration et de relaxation – classés par âge et par domaine.",
    parentsSpacePoints: [
        "Sans inscription, sans données personnelles",
        "Pour les 3 à 12 ans, avec dessins",
        "Des consignes claires, étape par étape",
      ],
    parentsSpaceCta: "Découvrir les exercices",
    proSpaceTitle: "Espace pro",
    proSpaceBadge: "Abonnement",
    proSpaceText:
      "Pour les psychomotriciens et les ergothérapeutes\u00a0: vous décrivez l’enfant dans un court profil, l’assistant Motorika propose des exercices, une séance, des fiches, du matériel et des formulations de compte rendu – vous gardez la décision professionnelle.",
    proSpacePoints: [
        "Profil de l’enfant en 8 étapes – sans texte libre",
        "129 exercices illustrés avec adaptations par problème",
        "Fiches, matériel et comptes rendus prêts à imprimer",
      ],
    proSpaceCta: "Essayer maintenant",

    featuresTitle: "Ce que permet l’espace pro",
    featuresText:
      "Un profil d’enfant plutôt qu’une longue description\u00a0: cochez l’âge, les problèmes, les objectifs et le cadre – le reste est prêt.",
    promptDemo:
      "Profil\u00a0: 6 ans · TDC · équilibre, planification · 45 min",
    features: [
      {
        key: "profil",
        title: "Profil de l’enfant & séance",
        text: "Âge, problèmes, objectifs, particularités et cadre – une proposition avec exercices, séance en trois phases, variantes et devoirs.",
      },
      {
        key: "arbeitsblatt",
        title: "Générateur de fiches",
        text: "Exercices graphiques, labyrinthes, points à relier, symétries et plus – selon le thème et l’âge.",
      },
      {
        key: "material",
        title: "Générateur de matériel",
        text: "Dés moteurs, cartes d’ateliers, memory, diplômes, cartes de récompense et plannings – avec les dessins des exercices.",
      },
      {
        key: "bibliothek",
        title: "Bibliothèque d’exercices",
        text: "129 exercices illustrés avec déroulement, différenciation, sécurité et adaptations par problème.",
      },
      {
        key: "suche",
        title: "Recherche par problème",
        text: "Du TDC, du TDAH ou de la tenue du crayon aux activités, jeux, fiches et matériel – comme piste, pas comme diagnostic.",
      },
      {
        key: "dokumentation",
        title: "Comptes rendus",
        text: "Cochez le niveau et l’évolution par domaine – un texte factuel pour l’équipe ou les parents, avec des initiales au lieu du nom.",
      },
    ],
    bridgeTitle: "La psychomotricité et l’ergothérapie réunies",
    bridgeText:
      "Motorika pense les deux disciplines ensemble et reste proche de la pratique à l’école et en maison relais\u00a0: peu de déplacements, peu de matériel, des critères d’observation clairs.",

    trustTitle: "La protection des données dès la conception",
    trustText:
      "Les données concernant les enfants méritent une protection particulière. C’est pourquoi Motorika est conçu pour que vous en ayez besoin le moins possible.",
    trustPoints: [
      {
        title: "Serveurs dans l’UE",
        text: "Le compte et les données enregistrées sont hébergés à Francfort (UE). Les propositions sont calculées directement dans votre navigateur – rien n’est envoyé à des tiers.",
      },
      {
        title: "Des initiales plutôt que des noms",
        text: "Vous travaillez avec des initiales. Les adresses e-mail, numéros de téléphone et dates de naissance sont supprimés automatiquement avant l’enregistrement.",
      },
      {
        title: "Aucun service externe",
        text: "Ni traceur, ni cookie, ni publicité. La bibliothèque d’exercices fait partie de l’application.",
      },
      {
        title: "Export et suppression",
        text: "Exportez toutes vos données à tout moment ou supprimez définitivement le compte avec tout son contenu.",
      },
    ],
    trustLink: "En savoir plus sur la confidentialité",

    pricingTitle: "Tarifs",
    pricingText: "Gratuit pour les thérapeutes pendant la phase de lancement – sans carte bancaire.",
    pricingPlans: [
      {
        key: "eltern",
        name: "Parents",
        price: "0 €",
        period: "pour toujours",
        points: [
          "Catalogue d’exercices complet",
          "Filtres par âge et par domaine",
          "Aucune inscription nécessaire",
        ],
        cta: "Voir les exercices",
        href: "/eltern",
      },
      {
        key: "pro",
        name: "Pro",
        price: "0 €",
        period: "pendant la phase de lancement",
        points: [
          "Tous les outils de l’assistant Motorika",
          "Fiches et matériel à imprimer sans limite",
          "Historique et modèles",
          "Centre de confidentialité",
        ],
        cta: "Inscription gratuite",
        href: "/registrieren",
        highlight: true,
      },
      {
        key: "team",
        name: "Équipe / école",
        price: "Sur demande",
        period: "",
        points: [
          "Plusieurs professionnels",
          "Modèles partagés (prévu)",
          "Contrat de sous-traitance (art. 28 RGPD)",
        ],
        cta: "Nous contacter",
        href: "/impressum",
      },
    ],
    pricingNote: "Pendant la phase de lancement, toutes les fonctions pro sont gratuites. Si cela change, nous vous prévenons à l’avance – aucun frais automatique.",

    finalTitle: "Prêt pour votre prochaine séance\u00a0?",
    finalText: "Créez votre compte gratuit – votre première séance est préparée en quelques minutes.",
    heroCardChips: [
        "Adaptations TDC",
        "Observation",
        "Devoirs",
      ],
  },

  eltern: {
    teaserTitle: "Vous êtes psychomotricien ou ergothérapeute\u00a0?",
    teaserText:
      "Dans l’espace pro, Motorika prépare des séances complètes, crée des fiches d’exercices et rédige des comptes rendus – en quelques minutes.",
    teaserCta: "Découvrir l’espace pro",
  },

  auth: {
    loginTitle: "Se connecter",
    loginText: "Bon retour dans votre espace pro.",
    registerTitle: "Créer un compte",
    registerText:
      "Gratuit pour les psychomotriciens et les ergothérapeutes – tous les outils pro, sans carte bancaire.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    passwordHint: "Au moins 10 caractères.",
    displayName: "Nom d’affichage",
    displayNameHint: "Comment souhaitez-vous que nous vous appelions\u00a0? (facultatif)",
    profession: "Profession",
    professions: {
      psychomotorik: "Psychomotricité",
      ergotherapie: "Ergothérapie",
      andere: "Autre",
    },
    consentPrivacyPrefix: "J’ai lu et j’accepte la ",
    consentPrivacyLink: "politique de confidentialité",
    consentPrivacySuffix: ".",
    consentNoNames:
      "Je ne saisis ni noms d’enfants ni autres données permettant de les identifier\u00a0; je travaille avec des initiales.",
    consentRequired: "Veuillez confirmer les deux points.",
    submitLogin: "Se connecter",
    submitRegister: "Créer un compte",
    magicLinkTitle: "Se connecter sans mot de passe",
    magicLinkText: "Nous vous envoyons un lien de connexion à usage unique.",
    submitMagicLink: "Envoyer le lien",
    magicLinkSent:
      "Si un compte existe pour cette adresse, le lien de connexion est en route. Veuillez vérifier votre boîte de réception.",
    registerSuccess:
      "Presque terminé\u00a0! Veuillez confirmer votre adresse e-mail grâce au lien que nous venons de vous envoyer.",
    noAccount: "Pas encore de compte\u00a0?",
    haveAccount: "Déjà inscrit\u00a0?",
    toRegister: "Créer un compte",
    toLogin: "Se connecter",
    logout: "Se déconnecter",
    errors: {
      invalidCredentials: "Adresse e-mail ou mot de passe incorrect.",
      emailNotConfirmed: "Veuillez d’abord confirmer votre adresse e-mail.",
      weakPassword: "Le mot de passe est trop court (au moins 10 caractères).",
      invalidEmail: "Veuillez saisir une adresse e-mail valide.",
      userExists: "Un compte existe déjà pour cette adresse e-mail.",
      rateLimited: "Trop de tentatives. Veuillez patienter un instant.",
      callbackFailed: "Le lien est invalide ou a expiré. Veuillez en demander un nouveau.",
      generic: "Cela n’a pas fonctionné. Veuillez réessayer.",
    },
    notConfiguredTitle: "Version de démonstration\u00a0: connexion indisponible",
    notConfiguredText:
      "Cette version fonctionne sans base de données. Vous pouvez tout de même découvrir l’espace pro en démo – les fiches d’exercices et le matériel fonctionnent, rien n’est enregistré.",
    openDemo: "Ouvrir la démo",
    checking: "Vérification de la connexion …",
    secureNote:
      "Votre connexion est conservée uniquement dans le stockage local de votre navigateur (techniquement nécessaire, sans cookie).",
  },

  app: {
    areaName: "Espace pro",
    nav: {
      dashboard: "Mes enfants",
      kinder: "Enfants",
      werkzeuge: "Outils libres",
      profil: "Profil de l’enfant",
      arbeitsblatt: "Fiches d’exercices",
      material: "Matériel",
      bibliothek: "Bibliothèque",
      suche: "Recherche par problème",
      dokumentation: "Comptes rendus",
      verlauf: "Historique & modèles",
      datenschutz: "Centre de confidentialité",
      groupTools: "Espace de travail",
      groupAccount: "Compte",
      more: "Plus",
    },
    navShort: { kinder: "Enfants", bibliothek: "Bibliothèque", werkzeuge: "Outils" },
    demoLabel: "Mode démo",
    demoBanner:
      "Démo – sans connexion. Les profils d’enfants sont enregistrés uniquement dans ce navigateur, l’historique est désactivé.",
    loadingSession: "Chargement …",
    proGateTitle: "Cette fonction fait partie de l’abonnement pro",
    proGateText:
      "Avec l’abonnement pro, vous accédez à tous les outils, à l’historique et aux modèles.",
    proGateCta: "Souscrire un abonnement",
    proGateSoon: "Le paiement sera activé prochainement.",
    privacyHint:
      "Ne saisissez ni noms, ni dates de naissance, ni coordonnées. Utilisez des initiales (p. ex. «\u00a0K.M.\u00a0»).",
    piiRemoved: (items: string) =>
      `Pour protéger la vie privée, ces éléments ont été retirés avant l’enregistrement\u00a0: ${items}.`,
    piiTypes: {
      email: "adresse e-mail",
      phone: "numéro de téléphone",
      date: "date",
      matricule: "numéro de matricule",
      iban: "IBAN",
      name: "nom possible",
    },
    unauthorized: "Veuillez vous connecter.",

    dashboard: {
      greeting: (name: string) => (name ? `Bonjour ${name}` : "Bonjour"),
      title: "Par quoi commençons-nous aujourd’hui\u00a0?",
      text: "Remplissez un profil d’enfant – l’assistant Motorika propose des exercices adaptés, une séance, des fiches, du matériel et des devoirs.",
      toolsTitle: "Tous les outils",
      recentTitle: "Enregistrés récemment",
      recentEmpty: "Rien d’enregistré pour l’instant. Commencez par un profil d’enfant.",
    },

    tools: {
      stunde: "Séance",
      arbeitsblatt: "Fiche d’exercices",
      material: "Matériel",
      foerderziel: "Recherche par objectif",
      diagnose: "Recherche par diagnostic",
      bericht: "Compte rendu",
      frei: "Demande libre",
    },

    arbeitsblatt: {
      title: "Générateur de fiches",
      type: "Type de fiche",
      age: "Âge",
      difficulty: "Difficulté",
      difficulties: { 1: "Facile", 2: "Moyen", 3: "Difficile" },
      color: "Couleur",
      colorBw: "Noir et blanc",
      colorColor: "Couleur",
      lines: "Lignes d’écriture",
      linesOn: "Avec lignes",
      linesOff: "Sans",
      font: "Police",
      fonts: {
        andika: "Andika",
        druck: "Script",
        grundschrift: "Proche de l’écriture scolaire",
      },
      newVariant: "Autre variante",
      preview: "Aperçu (A4)",
      namePlaceholder: "Nom",
      dateLabel: "Date",
      therapistTip: "Conseil pour la mise en œuvre",
      editTexts: "Modifier les textes",
      fieldTitle: "Titre",
      fieldInstruction: "Consigne",
      save: "Enregistrer dans l’historique",
      types: {
        schwung: "Exercices graphiques",
        schneiden: "Découpage",
        punkte: "Relier les points",
        labyrinth: "Labyrinthe",
        muster: "Compléter la suite",
        spiegel: "Symétrie",
        nachfahren: "Repasser les tracés",
        wahrnehmung: "Perception visuelle",
        konzentration: "Fiche de concentration",
      },
    },

    material: {
      title: "Générateur de matériel",
      type: "Matériel",
      age: "Âge",
      preview: "Aperçu (A4)",
      cutHint: "Découper le long des pointillés.",
      glueHint: "Plier et coller les languettes.",
      types: {
        bildkarten: "Cartes-images",
        wuerfel: "Dé moteur",
        stationen: "Cartes d’ateliers",
        memory: "Memory",
        domino: "Dominos",
        wuerfelspiel: "Jeu de dé",
        urkunde: "Diplôme",
        belohnung: "Cartes de récompense",
        wochenplan: "Planning hebdomadaire",
      },
      urkundeFor: "pour",
      urkundeDate: "Date",
      urkundeSignature: "Signature",
      wochenplanDays: ["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"],
      wochenplanExercise: "Exercice",
      station: "Atelier",
      start: "Départ",
      goal_: "Arrivée",
      labels: {
        backside: "Verso",
        liked: "Ce que j’ai aimé\u00a0:",
        rules: "Règles du jeu",
        materialLabel: "Matériel",
        glueTab: "coller",
        cutLegend: "découper",
        foldLegend: "plier",
        week: "Semaine",
        stamps: "Collectionne 5 tampons",
        diceTitle: "Dé moteur",
      },
      save: "Enregistrer dans l’historique",
      newVariant: "Autre variante",
    },

    dokumentation: {
      title: "Comptes rendus",
      kuerzel: "Initiales",
      kuerzelHint: "2 à 6 caractères, p. ex. K.M.",
      kuerzelInvalid: "Veuillez utiliser uniquement des initiales courtes (2 à 6 caractères, p. ex. «\u00a0K.M.\u00a0»).",
      copyText: "Copier le texte",
    },

    verlauf: {
      title: "Historique & modèles",
      text: "Vos résultats enregistrés. Les modèles ne sont pas supprimés automatiquement.",
      filterAll: "Tous",
      filterTemplates: "Modèles uniquement",
      empty: "Aucune entrée pour le moment.",
      template: "Modèle",
      markTemplate: "Garder comme modèle",
      unmarkTemplate: "Retirer des modèles",
      deleteConfirm: "Supprimer définitivement cette entrée\u00a0?",
      expires: (date: string) => `Sera supprimé automatiquement le ${date}`,
      neverExpires: "Ne sera pas supprimé automatiquement",
      created: (date: string) => `Créé le ${date}`,
      openTool: "Rouvrir dans l’outil",
      notFound: "Entrée introuvable.",
      loadError: "Les entrées n’ont pas pu être chargées.",
      demoEmpty: "Rien n’est enregistré en mode démo.",
    },

    datenschutz: {
      title: "Centre de confidentialité",
      text: "Ici, vous gardez le contrôle de vos données.",
      whereTitle: "Où et comment vos données sont traitées",
      whereItems: [
        "Site web\u00a0: diffusé de manière statique via GitHub Pages (GitHub Inc., États-Unis). GitHub traite techniquement votre adresse IP\u00a0; le site lui-même n’enregistre rien.",
        "Compte, résultats enregistrés et profils d’enfants\u00a0: Supabase, centre de données de Francfort (UE), protégés par la Row Level Security – vous seul voyez vos données.",
        "Les propositions, fiches, le matériel et les comptes rendus sont calculés par l’assistant Motorika directement dans votre navigateur, à partir de la bibliothèque d’exercices intégrée. Aucun contenu n’est envoyé à des tiers.",
        "Les profils d’enfants sont pseudonymisés (initiales uniquement, aucun nom) et ne sont enregistrés que si vous le choisissez expressément. Ils sont supprimés automatiquement après la durée de conservation sans utilisation.",
        "Aucun cookie\u00a0: la connexion et votre choix de langue sont conservés dans le stockage local de votre navigateur (techniquement nécessaire ou souhaité par vous). Ni analyse, ni publicité.",
        "En tant que professionnel, vous êtes responsable des données de vos patients\u00a0; Motorika les traite pour votre compte.",
      ],
      providerLabel: "Calcul des propositions",
      providerValue: "Dans le navigateur – aucune transmission à des tiers",
      retentionTitle: "Durée de conservation",
      retentionText:
        "Les résultats enregistrés sont supprimés automatiquement après cette durée, les profils d’enfants après cette durée sans utilisation. Les modèles ne sont pas concernés.",
      retentionOptions: { 30: "30 jours", 90: "90 jours", 365: "365 jours" },
      retentionSave: "Enregistrer",
      retentionSaved: "Durée de conservation enregistrée.",
      exportTitle: "Exporter vos données (art. 20 RGPD)",
      exportText:
        "Téléchargez toutes les données de votre compte au format JSON\u00a0: profil, consentements, résultats enregistrés et profils d’enfants.",
      exportButton: "Télécharger l’export",
      consentsTitle: "Vos consentements",
      consentsEmpty: "Aucune entrée.",
      consentKinds: {
        privacy_policy: "Politique de confidentialité acceptée",
        no_child_identifiers: "Aucune donnée identifiante d’enfant",
      } as Record<string, string>,
      deleteTitle: "Supprimer le compte (art. 17 RGPD)",
      deleteText:
        "Votre compte et tous les contenus enregistrés sont supprimés immédiatement et définitivement. Cette action est irréversible.",
      deleteConfirmLabel: (word: string) => `Saisissez «\u00a0${word}\u00a0» pour confirmer`,
      deleteWord: "SUPPRIMER",
      deleteButton: "Supprimer définitivement le compte",
      demoDisabled: "En mode démo, il n’y a ni compte ni données enregistrées.",
      exportError: "L’export a échoué. Veuillez réessayer.",
      deleteMismatch: "Veuillez saisir exactement le mot de confirmation.",
      deleted: "Votre compte a été supprimé.",
      deletedText:
        "Votre compte, votre profil, vos preuves de consentement, les profils d’enfants et tous les résultats enregistrés ont été définitivement supprimés.",
      planLabel: "Votre formule",
      version: "Version",
      plans: { free: "Base", pro: "Pro" } as Record<string, string>,
      testPhase: "Gratuit pendant la phase de lancement – toutes les fonctions sont activées",
    },
  },

  print: {
    footer: "Créé avec Motorika",
  },

  legal: {
    asOf: "Dernière mise à jour :",
    datePlaceholder: "[DATE]",
  },

  language: {
    label: "Langue",
    switchTo: "Changer de langue",
    names: { de: "Deutsch", fr: "Français" },
    short: { de: "DE", fr: "FR" },
  },
};
