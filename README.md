# Motorika

KI-gestützte Web-App für **Psychomotorik und Ergotherapie** (Arbeitstitel) – mit kostenlosem **Elternbereich** und einem **Profi-Bereich** für Fachkräfte. Entwickelt mit Blick auf die Praxis an Schulen in Luxemburg.

- **Elternbereich** (`/eltern`): Übungskatalog für Kinder von 3 bis 8 Jahren, filterbar nach Alter, Förderbereich und Kategorie – ohne Anmeldung, ohne personenbezogene Daten.
- **Profi-Bereich** (`/app`): Stundenplaner, Arbeitsblattgenerator, Materialgenerator, Förderziel-Suche, Diagnose-Suche, Dokumentation, Verlauf & Vorlagen, Datenschutz-Center.

Konzept: [`docs/KONZEPT.md`](docs/KONZEPT.md) · Datenschutz-Checkliste: [`docs/DSGVO.md`](docs/DSGVO.md)

---

## Technik

| Bereich | Technologie |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript), React 19 |
| Styling | Tailwind CSS 4, Schriften über `next/font` (selbst gehostet) |
| Datenbank & Auth | Supabase (`@supabase/ssr`, `@supabase/supabase-js`), Row Level Security |
| KI | Claude über `@anthropic-ai/sdk` (Anthropic API) oder `@anthropic-ai/bedrock-sdk` (AWS Bedrock, EU) |
| Validierung | zod (strukturierte JSON-Ausgaben der KI werden validiert) |
| Icons | lucide-react |

Keine Analyse-Tools, keine Tracker, keine externen Skripte. Einziges Cookie: die Supabase-Sitzung (technisch notwendig, daher kein Cookie-Banner).

---

## Schnellstart

```bash
npm install
cp .env.example .env.local   # Windows (PowerShell): Copy-Item .env.example .env.local
npm run dev                  # http://localhost:3000
```

### Eingeschränkter Modus (ohne Variablen)

Die App baut und läuft **ohne jede Umgebungsvariable**:

- Der **Elternbereich** lädt die Übungen aus der lokalen Datei `src/data/exercises.json`.
- Der **Profi-Bereich** zeigt einen Hinweis, dass Supabase noch nicht eingerichtet ist.
- Mit `DEMO_MODE=true` (nur wirksam, solange Supabase **nicht** konfiguriert ist) lässt sich der Profi-Bereich lokal ohne Anmeldung ansehen. Es wird **nichts gespeichert**.
- **Arbeitsblätter und Material** funktionieren auch ohne KI – mit Standardtexten. Die übrigen KI-Werkzeuge brauchen einen KI-Zugang.

---

## Supabase einrichten

1. Auf [supabase.com](https://supabase.com) ein neues Projekt anlegen – **Region: Central EU (Frankfurt), `eu-central-1`**. Die Region lässt sich später nicht ändern.
2. **Datenbank-Schema anlegen** – eine der beiden Varianten:
   - **SQL Editor** im Dashboard: Inhalt von `supabase/migrations/0001_init.sql` einfügen und ausführen, danach `supabase/seed.sql` (Übungskatalog).
   - **Supabase CLI**:
     ```bash
     supabase link --project-ref <PROJECT_REF>
     supabase db push
     psql "<CONNECTION_STRING>" -f supabase/seed.sql   # oder Inhalt im SQL Editor ausführen
     ```
3. **Automatische Löschung aktivieren:** Database → Extensions → `pg_cron` einschalten. Danach den `pg_cron`-Abschnitt am Ende der Migration (erneut) ausführen, damit der tägliche Lösch-Job für abgelaufene Ergebnisse angelegt wird.
4. **Authentication → URL Configuration:**
   - *Site URL*: Ihre öffentliche Adresse (z. B. `https://motorika.lu`, lokal `http://localhost:3000`)
   - *Redirect URLs*: `<SITE_URL>/auth/callback` (für lokale Entwicklung zusätzlich `http://localhost:3000/auth/callback`)
5. **Authentication → Providers → Email:** „Confirm email“ aktiviert lassen. E-Mail-Vorlagen (Bestätigung, Magic Link) auf Deutsch anpassen.
6. **Für den Betrieb:** eigenen SMTP-Dienst hinterlegen (Authentication → SMTP Settings), möglichst mit Sitz in der EU – der eingebaute Versand ist nur für Tests gedacht.
7. Unter *Project Settings → API* die **Project URL** und den **anon public key** in `.env.local` eintragen.

Der Übungskatalog hat eine einzige Quelle: `src/data/exercises.json`. Nach Änderungen `node scripts/generate-seed.mjs` ausführen, um `supabase/seed.sql` neu zu erzeugen.

---

## Umgebungsvariablen

| Variable | Pflicht | Beschreibung |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | für Profi-Bereich | Project URL des Supabase-Projekts (Region Frankfurt) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | für Profi-Bereich | Öffentlicher anon key (durch RLS abgesichert) |
| `NEXT_PUBLIC_SITE_URL` | empfohlen | Öffentliche Basis-URL, für Links in Auth-E-Mails |
| `AI_PROVIDER` | nein | `anthropic` (Standard) oder `bedrock` |
| `AI_MODEL` | nein | Modell überschreiben. Standard: `claude-sonnet-5-5` bzw. `anthropic.claude-sonnet-5-5` (Bedrock) |
| `AI_EFFORT` | nein | Denktiefe des Modells: `low`, `medium` (Standard), `high` |
| `ANTHROPIC_API_KEY` | bei `anthropic` | API-Schlüssel – **nur serverseitig**, nie mit `NEXT_PUBLIC_` |
| `AWS_REGION` | bei `bedrock` | `eu-central-1` (Frankfurt) |
| `AWS_ACCESS_KEY_ID` | bei `bedrock` | IAM-Zugang mit Bedrock-Berechtigung |
| `AWS_SECRET_ACCESS_KEY` | bei `bedrock` | zugehöriger Schlüssel |
| `AWS_SESSION_TOKEN` | optional | bei temporären Credentials |
| `AWS_BEARER_TOKEN_BEDROCK` | optional | Alternative: Bedrock-API-Key statt IAM-Schlüsseln |
| `PRO_GATE_ENABLED` | nein | `false` (Standard) = alle angemeldeten Nutzer:innen haben Profi-Zugang (Testphase) |
| `AI_DAILY_LIMIT` | nein | Maximale KI-Anfragen pro Nutzer:in und Tag (Standard 40) |
| `DEMO_MODE` | nein | `true` = lokale Vorschau des Profi-Bereichs ohne Supabase (wird ignoriert, sobald Supabase konfiguriert ist) |

`.env*`-Dateien sind per `.gitignore` ausgeschlossen – nur `.env.example` wird eingecheckt.

---

## KI

- Standardmodell: **`claude-sonnet-5-5`** (Anthropic API) bzw. **`anthropic.claude-sonnet-5-5`** (Bedrock).
- Alle Ausgaben sind strukturiertes JSON und werden mit zod validiert. Bei Arbeitsblättern und Material liefert die KI **nur Texte** (Titel, Arbeitsauftrag, Inhalte); Linien, Labyrinthe, Punktbilder und Drucklayouts werden **deterministisch als SVG** berechnet.
- Die KI antwortet in der Sprache der Oberfläche (derzeit Deutsch).
- Vor jeder Anfrage entfernt ein **serverseitiger PII-Filter** E-Mail-Adressen, Telefonnummern, Datumsangaben, luxemburgische Matrikelnummern (13 Ziffern) u. a. Prompts werden **nicht protokolliert**; pro Nutzer:in gilt ein Tageslimit.
- **Für Gesundheitsdaten empfohlen: `AI_PROVIDER=bedrock` mit `AWS_REGION=eu-central-1`**, damit die Verarbeitung in der EU bleibt. Vorab in der Bedrock-Konsole prüfen, ob das Modell in `eu-central-1` freigeschaltet ist (Model access); andernfalls ein verfügbares Modell bzw. EU-Inferenzprofil über `AI_MODEL` setzen.

---

## Deployment

- **Vercel:** `vercel.json` setzt die Funktionsregion auf **`fra1` (Frankfurt)**. Umgebungsvariablen im Vercel-Projekt hinterlegen, danach neu deployen (Variablen mit `NEXT_PUBLIC_` werden beim Build eingebettet).
- **Andere Hoster:** Jeder Node.js-Hoster mit Rechenzentrum in der EU funktioniert (`npm run build` und `npm start`).
- Nach dem Deployment Site URL und Redirect URL in Supabase auf die Produktionsadresse setzen.
- Vor dem Livegang die Checkliste in [`docs/DSGVO.md`](docs/DSGVO.md) abarbeiten (AVV/DPA, DSFA, Rechtstexte).

---

## Projektstruktur

```
docs/                       Konzept und DSGVO-Checkliste
scripts/generate-seed.mjs   erzeugt supabase/seed.sql aus src/data/exercises.json
supabase/migrations/        Datenbankschema inkl. RLS, Trigger, Löschfunktionen
supabase/seed.sql           Übungskatalog (generiert)
src/app/                    Routen (App Router)
src/components/             UI-, Arbeitsblatt- und Material-Komponenten
src/content/legal/          Rechtstexte (Impressum, Datenschutzerklärung)
src/data/exercises.json     Übungskatalog (Quelle + Fallback ohne Datenbank)
src/lib/ai/                 KI-Client, Prompts, Schemas, Router
src/lib/i18n/de.ts          alle deutschen Oberflächentexte
src/lib/privacy/            PII-Filter
src/lib/supabase/           Supabase-Clients (Server, Proxy)
src/lib/worksheets/         deterministische SVG-Motoren für Arbeitsblätter
src/lib/material/           Inhalts-Schemas für den Materialgenerator
```

### Routen

| Route | Beschreibung |
|---|---|
| `/` | Startseite |
| `/eltern`, `/eltern/[slug]` | Übungskatalog und Übungsdetails |
| `/login`, `/registrieren` | Anmeldung (Passwort oder Magic Link), Registrierung mit Einwilligungen |
| `/auth/callback` | Rücksprung aus Bestätigungs- und Anmelde-E-Mails |
| `/app` | Dashboard mit freier KI-Anfrage und automatischer Werkzeugwahl |
| `/app/stunde` | Stundenplaner |
| `/app/arbeitsblatt` | Arbeitsblattgenerator (A4, druckfertig) |
| `/app/material` | Materialgenerator (A4, druckfertig) |
| `/app/foerderziele` | Förderziel-Suche |
| `/app/diagnosen` | Suche nach Diagnosen |
| `/app/dokumentation` | Beobachtungen und Therapieberichte |
| `/app/verlauf` | Verlauf & Vorlagen |
| `/app/datenschutz` | Datenschutz-Center (Export, Löschung, Aufbewahrungsdauer) |
| `/datenschutz`, `/impressum` | Rechtstexte |
| `POST /api/ai/route` | KI-Router (ordnet freie Anfragen einem Werkzeug zu) |
| `POST /api/ai/generate` | KI-Generierung für alle Werkzeuge |
| `GET /api/export` | JSON-Export aller eigenen Daten (Art. 20 DSGVO) |

### Erweiterungspunkte

- **Abo / Bezahlung:** Zugriff wird über `profiles.plan` (`free` | `pro`) und `PRO_GATE_ENABLED` gesteuert. Die Prüfung liegt zentral in `src/lib/billing.ts` – dort kann später Stripe (Checkout + Webhook, der `profiles.plan` setzt) angebunden werden.
- **Mehrsprachigkeit (FR / LB / EN):** Alle UI-Texte stehen in `src/lib/i18n/de.ts`. Weitere Sprachen als Dateien mit gleicher Struktur ergänzen (siehe `src/lib/i18n/index.ts`).

---

## Befehle

```bash
npm run dev                     # Entwicklungsserver
npm run build                   # Produktions-Build
npm start                       # Produktionsserver
npm run lint                    # ESLint
node scripts/generate-seed.mjs  # supabase/seed.sql neu erzeugen
```

---

## Résumé (français)

**Motorika** (titre de travail) est une web-app IA pour psychomotriciens et ergothérapeutes (contexte : Luxembourg, écoles), avec un **espace parents gratuit**.

- **Stack :** Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Supabase (auth + base de données avec RLS), Claude via `@anthropic-ai/sdk` ou AWS Bedrock (`@anthropic-ai/bedrock-sdk`), zod.
- **Démarrage :** `npm install`, copier `.env.example` vers `.env.local`, `npm run dev`. Sans variables, l'app fonctionne en mode dégradé : espace parents servi depuis `src/data/exercises.json`, espace pro avec un message explicatif (`DEMO_MODE=true` pour une prévisualisation locale sans Supabase, rien n'est sauvegardé). Fiches et matériel fonctionnent sans IA avec des textes par défaut.
- **Supabase :** créer le projet en **région UE Frankfurt (eu-central-1)**, exécuter `supabase/migrations/0001_init.sql` puis `supabase/seed.sql` (SQL editor ou `supabase db push`), activer `pg_cron` pour la purge automatique, configurer Site URL et Redirect URL `<SITE_URL>/auth/callback`.
- **IA :** modèle par défaut `claude-sonnet-5-5` ; pour les données de santé, **recommandé : `AI_PROVIDER=bedrock` en `eu-central-1`** (vérifier la disponibilité du modèle dans la console Bedrock). Filtre PII côté serveur, pas de logs de prompts, limite quotidienne par utilisateur.
- **Déploiement :** Vercel région `fra1` (`vercel.json`) ou tout hébergeur UE.
- **RGPD :** voir `docs/DSGVO.md` (AVV/DPA, DPIA, registre, TOMs, durée de conservation, droits). Ce n'est pas un avis juridique.
