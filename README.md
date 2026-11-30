# Motorika

KI-gestützte Web-App für **Psychomotorik und Ergotherapie** (Arbeitstitel) – mit kostenlosem **Elternbereich** und einem **Profi-Bereich** für Fachkräfte. Entwickelt mit Blick auf die Praxis an Schulen in Luxemburg.

**Live (GitHub Pages):** https://margorior.github.io/motorika/ – zweisprachig **Deutsch / Français** (`/de/…`, `/fr/…`)

- **Elternbereich** (`/<lang>/eltern/`): Übungskatalog für Kinder von 3 bis 8 Jahren, filterbar nach Alter, Förderbereich und Kategorie – ohne Anmeldung, ohne personenbezogene Daten, vollständig statisch.
- **Profi-Bereich** (`/<lang>/app/`): Stundenplaner, Arbeitsblattgenerator, Materialgenerator, Förderziel-Suche, Diagnose-Suche, Dokumentation, Verlauf & Vorlagen, Datenschutz-Center.

Konzept: [`docs/KONZEPT.md`](docs/KONZEPT.md) · Datenschutz-Checkliste: [`docs/DSGVO.md`](docs/DSGVO.md)

---

## Architektur

```
Browser ──(statische Dateien)──▶ GitHub Pages  (out/, kein eigener Server)
   │
   ├──(supabase-js, anon-Key + RLS)──▶ Supabase Frankfurt: Auth, Postgres (profiles, generations, …)
   │
   └──(functions.invoke, Region eu-central-1)──▶ Supabase Edge Function „ai“ (Frankfurt)
                                                   ├─ prüft JWT, Tageslimit (ai_usage), Abo
                                                   ├─ PII-Filter, Prompts, zod-Schemas
                                                   └─▶ Claude: AWS Bedrock eu-central-1 oder Anthropic API
```

| Bereich | Technologie |
|---|---|
| Frontend | Next.js 16 (App Router, **statischer Export** `output: "export"`), React 19, TypeScript |
| Styling | Tailwind CSS 4, Schriften über `next/font` (beim Build eingebettet, kein Google-Abruf) |
| Daten & Auth | Supabase (`@supabase/supabase-js` im Browser), Row Level Security |
| KI | Supabase Edge Function (Deno) mit `npm:@anthropic-ai/sdk` bzw. `npm:@anthropic-ai/bedrock-sdk`, Modell `claude-sonnet-5-5` |
| Validierung | zod (Eingaben und strukturierte KI-Ausgaben) |

Keine Analyse-Tools, keine Tracker, keine externen Skripte, **keine Cookies** (die Anmeldesitzung liegt im localStorage). Sicherheitsrelevantes passiert in der Datenbank (RLS) und in der Edge Function – nicht im Browser.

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

- Der **Elternbereich** funktioniert vollständig (Daten aus `src/data/exercises.json`).
- Der **Profi-Bereich** ist ohne Anmeldung ansehbar, ein Banner zeigt „Demo – es wird nichts gespeichert“.
- **Arbeitsblätter und Material** funktionieren mit Standardtexten (die Linien und Layouts sind deterministisch berechnet).
- **KI-Werkzeuge** sind deaktiviert (mit Hinweis); das Dashboard leitet freie Anfragen per Stichwort an das passende Werkzeug weiter.
- Login und Registrierung zeigen einen Hinweis und verlinken auf die Demo.

Der erste Deploy auf GitHub Pages läuft genau so – solange keine Repository-Variablen gesetzt sind.

---

## Sprachen (DE / FR)

- **URLs je Sprache:** `/de/…` und `/fr/…` (Segment `src/app/[lang]`, `generateStaticParams`), `<html lang>` passend. Deutsch ist Standard.
- **Startadresse `/`:** leitet im Browser auf die gespeicherte Sprache (localStorage `motorika-lang`), sonst auf die Browsersprache (Französisch → `/fr/`, sonst `/de/`). Ohne JavaScript bleiben zwei Links sichtbar. Alte Links ohne Sprachpräfix werden über die 404-Seite umgeleitet.
- **Umschalter DE | FR** in Kopfzeile, Fußzeile und Navigation des Profi-Bereichs: gleiche Seite in der anderen Sprache, Wahl wird gemerkt.
- **Texte:** `src/lib/i18n/de.ts` und `fr.ts` (Typ `Dictionary` erzwingt identische Schlüssel). Übungen: `src/data/exercises.json` / `exercises.fr.json` (gleiche Slugs). Rechtstexte: `src/content/legal/{de,fr}/`. Standardtexte von Arbeitsblättern und Material: `src/lib/worksheets/defaults.ts`, `src/lib/material/defaults.ts`.
- **KI:** Der Browser sendet `locale` an die Edge Function, die Prompts verlangen ausdrücklich die Antwort auf Deutsch bzw. Französisch. Die Stichwort-Weiterleitung im Demo-Modus versteht beide Sprachen.
- **Konto:** Bei der Registrierung wird die Sprache in den Metadaten und (Migration `0002_profile_locale.sql`) in `profiles.locale` gespeichert; danach folgt das Profil der gewählten Oberflächensprache.
- **Weitere Sprache** (z. B. LB/EN): Wörterbuch mit Typ `Dictionary` anlegen, in `src/lib/i18n/index.ts` (`locales`) eintragen, Übungen/Rechtstexte ergänzen.

## Supabase einrichten

1. Projekt auf [supabase.com](https://supabase.com) anlegen – **Region: Central EU (Frankfurt) / eu-central-1**.
2. Schema anlegen: im **SQL Editor** den Inhalt von `supabase/migrations/0001_init.sql` und `0002_profile_locale.sql` ausführen, danach `supabase/seed.sql` (Übungskatalog für später; die Website nutzt aktuell die JSON-Datei).
   Alternativ mit der CLI:
   ```bash
   supabase link --project-ref <PROJECT_REF>
   supabase db push
   ```
3. **pg_cron** aktivieren (Database → Extensions) und den Block am Ende der Migration erneut ausführen → tägliche Löschung abgelaufener Ergebnisse.
4. **Authentication → URL Configuration**
   - *Site URL*: `https://margorior.github.io/motorika/`
   - *Redirect URLs*: `https://margorior.github.io/motorika/de/app/` und `https://margorior.github.io/motorika/fr/app/` (oder `https://margorior.github.io/motorika/**`; lokal zusätzlich `http://localhost:3000/**` und `http://localhost:4173/motorika/**`)
5. **Authentication → Emails**: eigenen SMTP-Dienst (möglichst EU) hinterlegen, Vorlagen anpassen (zweisprachig DE/FR, z. B. über `{{ .Data.locale }}`). Bestätigungs- und Magic-Links landen auf `/<lang>/app/` und werden dort im Browser verarbeitet.
6. **Project Settings → API**: „Project URL“ und „anon public“ (bzw. „publishable“) Key notieren – beide sind öffentlich, geschützt wird über RLS.

---

## KI: Edge Function „ai“ deployen

Der Code liegt in `supabase/functions/ai/index.ts`. Die gemeinsam genutzten Module (Prompts, zod-Schemas, PII-Filter, Router) werden aus `src/` nach `supabase/functions/_shared/` **generiert** (`npm run edge:sync`, läuft automatisch vor jedem `npm run build`). Nach Änderungen an diesen Dateien also einmal bauen oder `npm run edge:sync` ausführen und `_shared/` mit committen.

```bash
# einmalig
supabase login
supabase link --project-ref <PROJECT_REF>

# Secrets (Vorlage: supabase/functions/.env.example → supabase/functions/.env, nie committen)
supabase secrets set --env-file supabase/functions/.env
#   oder einzeln, z. B. (empfohlen: Bedrock in Frankfurt):
supabase secrets set AI_PROVIDER=bedrock AWS_REGION=eu-central-1 \
  AWS_ACCESS_KEY_ID=… AWS_SECRET_ACCESS_KEY=… AI_DAILY_LIMIT=40
#   Alternative Anthropic API:
supabase secrets set AI_PROVIDER=anthropic ANTHROPIC_API_KEY=sk-ant-…

# Deploy (JWT wird in der Funktion selbst geprüft → kompatibel mit neuen API-Keys)
supabase functions deploy ai --no-verify-jwt
```

| Secret | Pflicht | Bedeutung |
|---|---|---|
| `AI_PROVIDER` | ja | `bedrock` (Claude über AWS Bedrock, **empfohlen für Gesundheitsdaten**) oder `anthropic` |
| `AWS_REGION` | bei `bedrock` | `eu-central-1` |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` | bei `bedrock` | IAM-Zugang mit Bedrock-Rechten (alternativ `AWS_SESSION_TOKEN` oder `AWS_BEARER_TOKEN_BEDROCK`) |
| `ANTHROPIC_API_KEY` | bei `anthropic` | API-Schlüssel |
| `AI_MODEL` | nein | Standard `claude-sonnet-5-5` bzw. `anthropic.claude-sonnet-5-5`. **Verfügbarkeit in eu-central-1 in der Bedrock-Konsole prüfen** (Model access) |
| `AI_EFFORT` | nein | `low` / `medium` (Standard) / `high` |
| `AI_DAILY_LIMIT` | nein | KI-Anfragen pro Person und Tag (Standard 40) |
| `PRO_GATE_ENABLED` | nein | `true` = nur `profiles.plan = 'pro'` darf KI nutzen |
| `ALLOWED_ORIGINS` | nein | zusätzliche Browser-Herkünfte (Komma-getrennt). Immer erlaubt: `https://margorior.github.io`, `http://localhost:*` |

`SUPABASE_URL` und `SUPABASE_ANON_KEY` stellt Supabase der Funktion automatisch bereit. Die Funktion nutzt **den JWT der angemeldeten Person** für alle Datenbankzugriffe (RLS gilt), protokolliert **niemals** Prompts und ist per CORS auf die oben genannten Herkünfte beschränkt. Der Browser ruft sie mit `FunctionRegion.EuCentral1` auf, sie läuft also in Frankfurt.

---

## GitHub Pages

Der Workflow `.github/workflows/deploy.yml` baut bei jedem Push auf `main` (oder manuell über *Actions → Run workflow*) und veröffentlicht `out/` auf GitHub Pages. Pages wird dabei automatisch aktiviert (`configure-pages` mit `enablement: true`); falls nicht: *Settings → Pages → Source: GitHub Actions*.

**Repository-Variablen** (*Settings → Secrets and variables → Actions → Variables*, keine Secrets – die Werte sind öffentlich):

| Variable | Wert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://<PROJECT_REF>.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon/publishable Key des Projekts |
| `NEXT_PUBLIC_PRO_GATE_ENABLED` | optional, `true` sobald das Abo aktiv ist |
| `NEXT_PUBLIC_AI_ENABLED` | optional, `false` blendet die KI-Werkzeuge aus |

`NEXT_PUBLIC_SITE_URL` (`https://margorior.github.io`) und `NEXT_PUBLIC_BASE_PATH` (`/motorika`) stehen fest im Workflow. Ohne die beiden Supabase-Variablen entsteht der Demo-Modus. Nach dem Setzen der Variablen den Workflow erneut ausführen (die Werte werden beim Build eingebettet).

> Hinweis: GitHub Pages erlaubt keine eigenen HTTP-Header. Die Content-Security-Policy und die Referrer-Policy stehen deshalb als `<meta>` im Root-Layout (`src/app/layout.tsx`); `frame-ancestors`/X-Frame-Options sind so nicht möglich.

---

## Projektstruktur

```
.github/workflows/deploy.yml   Build + Deploy auf GitHub Pages
docs/                          KONZEPT.md, DSGVO.md
scripts/
  sync-edge-shared.mjs         src/ → supabase/functions/_shared (vor jedem Build)
  fix-export-segments.mjs      Workaround für einen Windows-Fehler im Next-Export (postbuild)
  serve-out.mjs                lokale Vorschau von out/ unter /motorika/
  generate-seed.mjs            exercises.json → supabase/seed.sql
supabase/
  migrations/0001_init.sql     Schema, RLS, Trigger, delete_my_account(), Lösch-Job
  seed.sql                     Übungskatalog
  functions/ai/index.ts        Edge Function (Deno)
  functions/_shared/           generiert aus src/ – nicht von Hand ändern
src/
  app/(site)/                  Startseite, Elternbereich, Login, Registrierung, Rechtstexte
  app/app/                     Profi-Bereich (statische Hüllen, Daten im Browser)
  components/                  UI, Werkzeuge, Arbeitsblatt- und Material-Layouts
  lib/config.ts                öffentliche Build-Konfiguration, Demo-Erkennung
  lib/supabase/client.ts       Supabase im Browser
  lib/data/account.ts          Verlauf, Export, Aufbewahrung, Kontolöschung (RLS)
  lib/ai/                      Prompts, Schemas, Router, Aufruf der Edge Function
  lib/privacy/pii.ts           PII-Filter (auch in der Edge Function)
  lib/worksheets/, lib/material/  deterministische SVG-Motoren
  lib/i18n/de.ts               alle Oberflächentexte (Erweiterung FR/LB/EN vorbereitet)
  data/exercises.json          Übungskatalog des Elternbereichs
```

### Routen (mit `trailingSlash`, `<lang>` = `de` oder `fr`)

| Pfad | Inhalt |
|---|---|
| `/` | Sprachweiche → `/de/` oder `/fr/` |
| `/<lang>/` | Startseite |
| `/<lang>/eltern/`, `/<lang>/eltern/<slug>/` | Übungskatalog und Übungsseiten (statisch erzeugt) |
| `/<lang>/login/`, `/<lang>/registrieren/` | Anmeldung (Passwort + Magic Link), Registrierung mit Einwilligungen |
| `/<lang>/app/` | Dashboard mit freier KI-Anfrage |
| `/<lang>/app/stunde/`, `…/arbeitsblatt/`, `…/material/`, `…/foerderziele/`, `…/diagnosen/`, `…/dokumentation/` | Werkzeuge (Vorbelegung per URL-Parameter, `?from=<id>` lädt einen Verlaufseintrag) |
| `/<lang>/app/verlauf/`, `/<lang>/app/verlauf/eintrag/?id=<uuid>` | Verlauf, Vorlagen, Detailansicht |
| `/<lang>/app/datenschutz/` | Datenschutz-Center: JSON-Export (Art. 20), Aufbewahrungsdauer, Kontolöschung (Art. 17) |
| `/<lang>/datenschutz/`, `/<lang>/impressum/` | Rechtstexte (Vorlagen mit Platzhaltern) |

### Erweiterungspunkte

- **Bezahlung (Stripe):** `src/lib/billing.ts` + `profiles.plan` (nur serverseitig änderbar). Checkout und Webhook als weitere Edge Functions.
- **Sprachen:** `src/lib/i18n/` (Struktur von `de.ts` übernehmen), die Edge Function antwortet bereits je `locale`.
- **Übungskatalog aus der Datenbank:** Tabelle `exercises` + `seed.sql` sind vorhanden.

---

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run dev` | Entwicklungsserver |
| `npm run build` | statischer Export nach `out/` (inkl. `edge:sync` vorher) |
| `npm run serve:out` | `out/` lokal unter `/motorika/` ausliefern |
| `npm run lint` | ESLint |
| `npm run edge:sync` | gemeinsame Module für die Edge Function aktualisieren |
| `npm run db:seed-sql` | `supabase/seed.sql` aus `src/data/exercises.json` erzeugen |

---

## Résumé (français)

- **Hébergement :** site 100 % statique (`output: "export"`) publié sur **GitHub Pages** (https://margorior.github.io/motorika/) par le workflow `.github/workflows/deploy.yml` (push sur `main` ou lancement manuel). Aucun serveur Next.
- **Données :** le navigateur parle directement à **Supabase (Francfort)** avec la clé anon publique ; la sécurité repose sur la **RLS**. Historique, modèles, export JSON (Art. 20), durée de conservation et suppression du compte (Art. 17) se font côté client.
- **IA :** **Supabase Edge Function `ai`** (Deno) appelée en région `eu-central-1`. Elle vérifie le JWT, applique la limite quotidienne, le filtre de données personnelles et appelle Claude via **AWS Bedrock Francfort** (recommandé) ou l'API Anthropic. Les clés sont uniquement des **secrets Supabase** : `supabase secrets set …`, puis `supabase functions deploy ai --no-verify-jwt`.
- **Variables du dépôt GitHub** (*Settings → Secrets and variables → Actions → Variables*) : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (+ optionnel `NEXT_PUBLIC_PRO_GATE_ENABLED`, `NEXT_PUBLIC_AI_ENABLED`). Sans elles, le site est construit en **mode démo** : espace pro consultable sans login, rien n'est sauvegardé, IA désactivée ; fiches et matériel fonctionnent.
- **Langues :** site bilingue **DE / FR** (`/de/…`, `/fr/…`), redirection de la racine selon le choix mémorisé ou la langue du navigateur, sélecteur DE | FR (en-tête, pied de page, navigation de l’espace pro), textes dans `src/lib/i18n/{de,fr}.ts`, exercices `exercises.fr.json`, pages légales `src/content/legal/fr/`. L’IA répond dans la langue de l’interface.
- **Supabase :** projet en région Frankfurt, exécuter `0001_init.sql`, `0002_profile_locale.sql` puis `seed.sql`, activer `pg_cron`, Site URL `https://margorior.github.io/motorika/` et Redirect URLs `https://margorior.github.io/motorika/de/app/` et `…/fr/app/`.
- **RGPD :** voir `docs/DSGVO.md` (pas un avis juridique). GitHub Pages (GitHub Inc., USA) traite les adresses IP des visiteurs. Les données restent dans Supabase UE et l'IA passe par Francfort.
