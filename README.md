# Motorika

Web-App für **Psychomotorik und Ergotherapie** (Arbeitstitel) – mit kostenlosem **Elternbereich** und einem **Profi-Bereich** für Fachkräfte. Entwickelt mit Blick auf die Praxis an Schulen in Luxemburg.

**Live (GitHub Pages):** https://margorior.github.io/motorika/ – zweisprachig **Deutsch / Français** (`/de/…`, `/fr/…`)

- **Elternbereich** (`/<lang>/eltern/`): die elterngeeigneten Übungen der Bibliothek (mit Illustration und Version für zu Hause), filterbar nach Alter, Förderbereich und Kategorie – ohne Anmeldung, ohne personenbezogene Daten, vollständig statisch.
- **Profi-Bereich** (`/<lang>/app/`): Liste „Meine Kinder“ (Suche, Sortierung) → je Kind **eine Seite mit Reitern**: Übungen, Stunde, Arbeitsblätter, Material, Eltern (Übungen für zu Hause mit **QR-Code**), Bericht. Dazu Bibliothek mit 129 illustrierten Übungen, freie Werkzeuge ohne Profil (Arbeitsblatt, Material, Bericht, Suche nach Problem), Verlauf & Vorlagen, Datenschutz-Center.
- **Elternplan per QR-Code** (`/<lang>/eltern/plan/#gm-001.fm-012`): Der Code enthält nur Übungsnummern im Fragment der Adresse – kein Kürzel, kein Alter, keine Diagnose, keine Profil-ID; das Fragment wird nicht an den Server gesendet. Der QR-Code entsteht im Browser (`qrcode-generator`, kein externer Dienst). Dazu eine gestaltete **PDF-Seite für die Eltern** (A4, QR-Code, anklickbarer Knopf, Übungen mit Zeichnung) zum Speichern, Teilen (Web Share), Mailen oder Drucken – ebenfalls vollständig im Browser erzeugt (`src/lib/parent-sheet.ts`: Canvas → JPEG → minimales PDF, ohne Bibliothek), Dateiname und Inhalt ohne Angaben zum Kind.

Der **Motorika-Assistent** ist eine regelbasierte, deterministische Empfehlungs-Engine. Sie läuft vollständig im Browser auf einer kuratierten Übungsbibliothek – für die Vorschläge wird nichts an Dritte gesendet.

Konzept: [`docs/KONZEPT.md`](docs/KONZEPT.md) · Datenschutz-Checkliste: [`docs/DSGVO.md`](docs/DSGVO.md)

---

## Architektur

```
Browser ──(statische Dateien)──▶ GitHub Pages  (out/, kein eigener Server)
   │
   ├── Motorika-Assistent (src/lib/engine) + Bibliothek (src/generated/library.<lang>.json)
   │     Kinderprofil → Gewichtung → Filter → Bewertung → Stunde / Übungen / Material / Bericht
   │
   └──(supabase-js, anon-Key + RLS)──▶ Supabase Frankfurt: Auth, Postgres
                                         (profiles, child_profiles, generations, consent_events)
```

| Bereich | Technologie |
|---|---|
| Frontend | Next.js 16 (App Router, **statischer Export** `output: "export"`), React 19, TypeScript |
| Styling | Tailwind CSS 4, Schriften über `next/font` (beim Build eingebettet, kein Google-Abruf) |
| Daten & Auth | Supabase (`@supabase/supabase-js` im Browser), Row Level Security |
| Empfehlungen | `src/lib/engine` – reine Funktionen, Zufall nur über einen Seed (gleiches Profil + Seed = gleiches Ergebnis) |
| Bibliothek | `src/data/library` (Taxonomie v3, Vorlagen, Übungen `gm`/`fm`/`ps`), Illustrationen aus `src/lib/illustration` (SVG-Generator) |
| Validierung | zod (gespeicherte Daten), `scripts/validate-library.mjs` (Bibliothek) |

Keine Analyse-Tools, keine Tracker, keine externen Skripte, **keine Cookies** (die Anmeldesitzung liegt im localStorage). Sicherheitsrelevantes passiert in der Datenbank (RLS).

### Motorika-Assistent (Engine)

- **Eingabe:** ein strukturiertes **Kinderprofil** (kein Freitext): Alter, Kürzel (optional, nie ein Name), Schwierigkeiten mit Hauptproblem, bis zu 3 priorisierte Förderziele mit aktuellem Stand, Besonderheiten (z. B. „ermüdet schnell“, „mag keine Berührung“, „keine Sprünge“), Thema, Rahmen (Dauer, Einzel/Partner/Gruppe, Ort, vorhandenes Material).
- **Ablauf:** Probleme → Gewichte je Förderbereich (Taxonomie) → harte Filter (Alter, Besonderheiten) → weiche Filter mit schrittweiser Lockerung (Ort, Material, Phase) → Bewertung (Gewichte × Übungsprofil, Schwierigkeit, Intensität, Abwechslung, zuletzt genutzte Übungen) → Zusammenstellung (Einstieg ≈ 20 % mit Begrüßungsritual, Hauptteil ≈ 60 % als Themen-Stationen, ruhiger Abschluss ≈ 20 % mit Reflexionsritual).
- **Dateien:** `profile.ts` (Profil, Besonderheiten), `select.ts` (Filter und Bewertung), `session.ts` (Stunde, Empfehlungen, Ersetzen/Hinzufügen, Hausaufgaben), `activities.ts` (Suche nach Problem), `report.ts` (Berichte aus Textbausteinen), `lexicon.ts` (Synonyme DE/FR für die Bibliothekssuche).
- **Prüfung:** `npm run check-engine` erzeugt Hunderte zufälliger Profile (3–12 Jahre, alle Probleme, Besonderheiten, Rahmen, DE/FR) und prüft u. a. nicht leere Phasen, Gesamtdauer, Altersgrenzen, Dubletten, fehlende Texte und dass die Ausschlüsse der Besonderheiten eingehalten werden.

### Bibliothek

- Quelle: `src/data/library/` – `taxonomy.json`, `templates.json` (Ziele, Beobachtung, Berichtsbausteine, Themen, Rituale, Elternbrief), `exercises/{gm,fm,ps}.json`.
- `npm run build:library` erzeugt daraus `src/generated/library.de.json` und `library.fr.json` (nicht versioniert, `.gitignore`). Läuft automatisch vor `dev`, `build` und `lint`.
- Der Profi-Bereich lädt die Datei der aktuellen Sprache bei Bedarf (dynamischer Import); Elternbereich und Übungsseiten werden beim Build statisch erzeugt.
- `npm run validate:library` prüft Schema, Taxonomie-Bezüge und Vollständigkeit DE/FR (läuft auch vor jedem Build).

---

## Schnellstart (lokal)

```bash
npm install
npm run dev                  # http://localhost:3000 – ohne Variablen im Demo-Modus
```

Mit Supabase: `.env.example` nach `.env.local` kopieren und `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` eintragen.

Statischen Export wie auf GitHub Pages prüfen:

```bash
# Git Bash: MSYS_NO_PATHCONV=1 voranstellen, sonst wird "/motorika" in einen Windows-Pfad umgeschrieben
NEXT_PUBLIC_BASE_PATH=/motorika npm run build
npm run serve:out            # http://localhost:4173/motorika/
```

### Demo-Modus (automatisch ohne Supabase-Variablen)

- Der **Elternbereich** funktioniert vollständig (Daten aus der Bibliothek).
- Der **Profi-Bereich** ist ohne Anmeldung ansehbar, ein Banner zeigt „Demo“. Alle Werkzeuge funktionieren, denn der Motorika-Assistent rechnet im Browser.
- **Kinderprofile** werden in der Demo nur im localStorage dieses Browsers gespeichert; der Verlauf wird nicht gespeichert.
- Login und Registrierung zeigen einen Hinweis und verlinken auf die Demo.

Der erste Deploy auf GitHub Pages läuft genau so – solange keine Repository-Variablen gesetzt sind.

---

## Sprachen (DE / FR)

- **URLs je Sprache:** `/de/…` und `/fr/…` (Segment `src/app/[lang]`, `generateStaticParams`), `<html lang>` passend. Deutsch ist Standard.
- **Startadresse `/`:** leitet im Browser auf die gespeicherte Sprache (localStorage `motorika-lang`), sonst auf die Browsersprache (Französisch → `/fr/`, sonst `/de/`). Ohne JavaScript bleiben zwei Links sichtbar. Alte Links ohne Sprachpräfix werden über die 404-Seite umgeleitet.
- **Umschalter DE | FR** in Kopfzeile, Fußzeile und Navigation des Profi-Bereichs: gleiche Seite in der anderen Sprache, Wahl wird gemerkt.
- **Texte:** `src/lib/i18n/de.ts` und `fr.ts` (Typ `Dictionary` erzwingt identische Schlüssel), Bereichsmodule in `src/lib/i18n/modules/`. Bibliothek und Vorlagen enthalten jeden Text auf Deutsch und Französisch. Rechtstexte: `src/content/legal/{de,fr}/`.
- **Konto:** Bei der Registrierung wird die Sprache in den Metadaten und (Migration `0002_profile_locale.sql`) in `profiles.locale` gespeichert.
- **Weitere Sprache** (z. B. LB/EN): Wörterbuch mit Typ `Dictionary` anlegen, in `src/lib/i18n/index.ts` (`locales`) eintragen, Bibliothek/Vorlagen und Rechtstexte ergänzen.

## Supabase einrichten

1. Projekt auf [supabase.com](https://supabase.com) anlegen – **Region: Central EU (Frankfurt) / eu-central-1**.
2. Schema anlegen: im **SQL Editor** den gesamten Inhalt von `supabase/setup.sql` einfügen und ausführen (alle Migrationen in einer Datei, erzeugt mit `npm run build:setup-sql`).
   Alternativ mit der CLI:
   ```bash
   supabase link --project-ref <PROJECT_REF>
   supabase db push
   ```
   `0003` entfernt nicht mehr benötigte Tabellen (Nutzungszähler, alter Übungskatalog) und legt `child_profiles` (gespeicherte, pseudonymisierte Kinderprofile, RLS) an.
3. **pg_cron** aktivieren (Database → Extensions) und den Block am Ende von `0001_init.sql` erneut ausführen → tägliche Löschung abgelaufener Ergebnisse und lange nicht benutzter Kinderprofile (`purge_expired_data()`).
4. **Authentication → URL Configuration**
   - *Site URL*: `https://margorior.github.io/motorika/`
   - *Redirect URLs*: `https://margorior.github.io/motorika/de/app/` und `https://margorior.github.io/motorika/fr/app/` (oder `https://margorior.github.io/motorika/**`; lokal zusätzlich `http://localhost:3000/**` und `http://localhost:4173/motorika/**`)
5. **E-Mails** – der Standard-Versand von Supabase stellt nur an Team-Mitglieder des Projekts zu. Zwei Wege:
   - *Start ohne E-Mail-Versand*: **Authentication → Sign In / Providers → Email → „Confirm email“ ausschalten**. Registrierung mit E-Mail + Passwort funktioniert dann sofort; der Login per E-Mail-Link bleibt ausgeblendet (`NEXT_PUBLIC_AUTH_EMAILS` nicht setzen).
   - *Mit E-Mail-Versand*: **Authentication → Emails → SMTP Settings** einen eigenen Dienst (möglichst EU, z. B. Brevo) hinterlegen, „Confirm email“ wieder einschalten, Vorlagen anpassen (zweisprachig DE/FR, z. B. über `{{ .Data.locale }}`) und die Repository-Variable `NEXT_PUBLIC_AUTH_EMAILS=true` setzen. Bestätigungs- und Magic-Links landen auf `/<lang>/app/` und werden dort im Browser verarbeitet.
6. **Project Settings → API**: „Project URL“ und „anon public“ (bzw. „publishable“) Key notieren – beide sind öffentlich, geschützt wird über RLS.

---

## GitHub Pages

Der Workflow `.github/workflows/deploy.yml` baut bei jedem Push auf `main` (oder manuell über *Actions → Run workflow*) und veröffentlicht `out/` auf GitHub Pages. Pages wird dabei automatisch aktiviert (`configure-pages` mit `enablement: true`); falls nicht: *Settings → Pages → Source: GitHub Actions*.

**Repository-Variablen** (*Settings → Secrets and variables → Actions → Variables*, keine Secrets – die Werte sind öffentlich):

| Variable | Wert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<PROJECT_REF>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon/publishable Key des Projekts |
| `NEXT_PUBLIC_PRO_GATE_ENABLED` | optional, `true` sobald das Abo aktiv ist (Startphase: kostenlos, nicht setzen) |
| `NEXT_PUBLIC_AUTH_EMAILS` | optional, `true` sobald ein eigener SMTP-Versand eingerichtet ist (Login per E-Mail-Link) |

`NEXT_PUBLIC_SITE_URL` (`https://margorior.github.io`) und `NEXT_PUBLIC_BASE_PATH` (`/motorika`) stehen fest im Workflow. Ohne die beiden Supabase-Variablen entsteht der Demo-Modus. Nach dem Setzen der Variablen den Workflow erneut ausführen (die Werte werden beim Build eingebettet).

> Hinweis: GitHub Pages erlaubt keine eigenen HTTP-Header. Die Content-Security-Policy und die Referrer-Policy stehen deshalb als `<meta>` im Root-Layout; `frame-ancestors`/X-Frame-Options sind so nicht möglich.

---

## Projektstruktur

```
.github/workflows/deploy.yml   Build + Deploy auf GitHub Pages
docs/                          KONZEPT.md, DSGVO.md
scripts/
  validate-library.mjs         prüft die Bibliothek (Schema, Taxonomie, DE/FR)
  build-library.mjs            erzeugt src/generated/library.{de,fr}.json
  check-engine.mjs             Zufallstest der Engine (Hunderte Profile)
  fix-export-segments.mjs      Workaround für einen Windows-Fehler im Next-Export (postbuild)
  serve-out.mjs                lokale Vorschau von out/ unter /motorika/
supabase/
  migrations/0001_init.sql     Schema, RLS, Trigger, delete_my_account(), Lösch-Job
  migrations/0002_profile_locale.sql  Sprache beim Registrieren
  migrations/0003_remove_ai.sql       child_profiles, Aufräumen, neue Löschregeln
src/
  app/[lang]/(site)/           Startseite, Elternbereich, Login, Registrierung, Rechtstexte
  app/[lang]/app/              Profi-Bereich (statische Hüllen, Daten im Browser)
  components/                  UI, Werkzeuge, Arbeitsblatt- und Material-Layouts
  data/library/                Übungsbibliothek (Quelle, DE/FR)
  generated/                   lokalisierte Bibliothek (generiert, nicht versioniert)
  lib/engine/                  Motorika-Assistent (deterministisch, mit Seed)
  lib/library/                 Typen und Laden der Bibliothek
  lib/illustration/            SVG-Generator für die Übungsillustrationen
  lib/config.ts                öffentliche Build-Konfiguration, Demo-Erkennung
  lib/supabase/client.ts       Supabase im Browser
  lib/data/account.ts          Verlauf, Export, Aufbewahrung, Kontolöschung (RLS)
  lib/data/profiles.ts         gespeicherte Kinderprofile (Supabase oder localStorage in der Demo)
  lib/privacy/pii.ts           Filter für personenbezogene Daten in Freitext-Notizen
  lib/worksheets/, lib/material/  deterministische SVG-Motoren
  lib/i18n/                    Oberflächentexte DE/FR
```

### Routen (mit `trailingSlash`, `<lang>` = `de` oder `fr`)

| Pfad | Inhalt |
|---|---|
| `/` | Sprachweiche → `/de/` oder `/fr/` |
| `/<lang>/` | Startseite |
| `/<lang>/eltern/`, `/<lang>/eltern/<slug>/` | Elternübungen und Übungsseiten (statisch erzeugt) |
| `/<lang>/eltern/plan/#<Übungsnummern>` | Übungen für zu Hause (Ziel des QR-Codes; Liste nur im Fragment, `noindex`) |
| `/<lang>/login/`, `/<lang>/registrieren/` | Anmeldung (Passwort + Magic Link), Registrierung mit Einwilligungen |
| `/<lang>/app/` | „Meine Kinder“: Liste der gespeicherten Profile mit Suche (Kürzel, Alter, Problem) und Sortierung |
| `/<lang>/app/profil/?new=1` | Neues Kinderprofil in 8 Schritten; mit Kürzel wird es am Ende automatisch gespeichert |
| `/<lang>/app/profil/?id=<Profil>` | Kinderseite mit Reitern (`&tab=uebungen|stunde|blaetter|material|hausaufgaben|bericht`); `&edit=1` = Profil bearbeiten |
| `/<lang>/app/suche/` | Suche nach Problem / Förderziel (Aktivitäten, Spiele, Arbeitsblätter, Material, Beschreibung) |
| `/<lang>/app/arbeitsblatt/`, `…/material/`, `…/dokumentation/`, `…/suche/` | Freie Werkzeuge ohne Kinderprofil (ein Menüpunkt, gemeinsame Reiterleiste); dieselben Werkzeuge sind auf der Kinderseite eingebettet |
| `/<lang>/app/bibliothek/`, `/<lang>/app/bibliothek/<slug>/` | Bibliothek mit Filtern und Übungsseiten |
| `/<lang>/app/verlauf/`, `/<lang>/app/verlauf/eintrag/?id=<uuid>` | Verlauf, Vorlagen, Detailansicht |
| `/<lang>/app/datenschutz/` | Datenschutz-Center: JSON-Export (Art. 20), Aufbewahrungsdauer, Kontolöschung (Art. 17) |
| `/<lang>/datenschutz/`, `/<lang>/impressum/` | Rechtstexte (Vorlagen mit Platzhaltern) |

### Erweiterungspunkte

- **Bezahlung (Stripe):** `src/lib/billing.ts` + `profiles.plan` (nur serverseitig änderbar). Checkout und Webhook z. B. als Supabase-Funktionen.
- **Sprachen:** `src/lib/i18n/` (Struktur von `de.ts` übernehmen) und Texte in Bibliothek/Vorlagen ergänzen.
- **Bibliothek erweitern:** neue Übungen in `src/data/library/exercises/*.json` nach `SPEC`/Taxonomie anlegen, `npm run validate:library` und `npm run check-engine` ausführen.

---

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver (erzeugt vorher die Bibliothek) |
| `npm run build` | Bibliothek prüfen und erzeugen, statischer Export nach `out/` |
| `npm run serve:out` | `out/` lokal unter `/motorika/` ausliefern |
| `npm run lint` | ESLint |
| `npm run build:library` | `src/generated/library.{de,fr}.json` erzeugen |
| `npm run validate:library` | Bibliothek prüfen |
| `npm run check-engine` | Engine mit zufälligen Profilen testen (Node ≥ 22.6, `--experimental-strip-types`) |

---

## Résumé (français)

- **Hébergement :** site 100 % statique (`output: "export"`) publié sur **GitHub Pages** (https://margorior.github.io/motorika/) par le workflow `.github/workflows/deploy.yml` (push sur `main` ou lancement manuel). Aucun serveur Next.
- **L'assistant Motorika :** moteur de recommandation **déterministe et à base de règles** (`src/lib/engine`), exécuté entièrement dans le navigateur sur une bibliothèque de **129 exercices illustrés** (`src/data/library`). Le point d'entrée est un **formulaire structuré « profil de l'enfant »** (âge, difficultés, objectifs prioritaires, particularités, thème, cadre) – aucune saisie de texte libre. Rien n'est envoyé à un tiers pour générer les propositions.
- **Données :** le navigateur parle directement à **Supabase (Francfort)** avec la clé anon publique ; la sécurité repose sur la **RLS**. Profils d'enfants pseudonymisés (`child_profiles`), historique, modèles, export JSON (Art. 20), durée de conservation et suppression du compte (Art. 17) se font côté client.
- **Variables du dépôt GitHub** (*Settings → Secrets and variables → Actions → Variables*) : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (+ optionnel `NEXT_PUBLIC_PRO_GATE_ENABLED`). Sans elles, le site est construit en **mode démo** : espace pro consultable sans login, tous les outils fonctionnent, les profils restent dans le localStorage du navigateur, l'historique n'est pas sauvegardé.
- **Langues :** site bilingue **DE / FR** (`/de/…`, `/fr/…`), redirection de la racine selon le choix mémorisé ou la langue du navigateur, sélecteur DE | FR, textes dans `src/lib/i18n/`, bibliothèque et modèles bilingues, pages légales `src/content/legal/fr/`.
- **Supabase :** projet en région Francfort, coller et exécuter `supabase/setup.sql` dans le SQL Editor (toutes les migrations), Site URL `https://margorior.github.io/motorika/` et Redirect URLs `https://margorior.github.io/motorika/**`. Sans service d’e-mail (SMTP) : désactiver « Confirm email » (inscription immédiate par e-mail + mot de passe). Avec SMTP (ex. Brevo) : le réactiver et mettre `NEXT_PUBLIC_AUTH_EMAILS=true`.
- **Tarif :** gratuit pour les thérapeutes pendant la phase de lancement (`NEXT_PUBLIC_PRO_GATE_ENABLED` non défini). L’abonnement (Stripe, `profiles.plan`) est prévu mais désactivé.
- **Commandes :** `npm run validate:library`, `npm run build:library`, `npm run check-engine`, `npm run build`.
- **RGPD :** voir `docs/DSGVO.md` (pas un avis juridique). GitHub Pages (GitHub Inc., USA) traite les adresses IP des visiteurs. Les données restent dans Supabase UE.
