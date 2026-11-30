# DSGVO-Checkliste für Motorika

> **Wichtiger Hinweis:** Dieses Dokument ist eine technische und organisatorische Arbeitshilfe, **keine Rechtsberatung**. Es ersetzt nicht die Prüfung durch eine Datenschutzbeauftragte, einen Datenschutzbeauftragten oder eine auf Datenschutzrecht spezialisierte Anwaltskanzlei. Rechtslage und Anbieterbedingungen ändern sich – vor dem Livegang alles aktuell prüfen.

Zuständige Aufsichtsbehörde in Luxemburg: **CNPD – Commission nationale pour la protection des données**, 15, Boulevard du Jazz, L-4370 Belvaux, [cnpd.public.lu](https://cnpd.public.lu). Nationales Begleitgesetz: Loi du 1er août 2018 portant organisation de la CNPD et mise en œuvre du RGPD.

---

## 1. Ausgangslage: Welche Daten fallen an?

| Bereich | Daten | Einordnung |
|---|---|---|
| Alle Seitenaufrufe | IP-Adresse, Zeitpunkt, angefragte URL, User-Agent – technisch beim Hoster **GitHub Pages** (GitHub Inc., USA) | Art. 6 Abs. 1 lit. f (Auslieferung, Sicherheit) |
| Elternbereich | darüber hinaus keine personenbezogenen Daten (kein Konto, keine Cookies, kein Tracking) | – |
| Profi-Konto | E-Mail, Passwort-Hash (bei Supabase Auth), Anzeigename, Beruf, Sprache, Tarif, Aufbewahrungsdauer | „normale“ Daten, Art. 6 DSGVO |
| Einwilligungen | Zeitstempel und Version (Datenschutzerklärung, Verzicht auf identifizierende Kinderdaten) | Nachweispflicht Art. 7 Abs. 1 |
| Eingaben & Ergebnisse | Alter, Förderziele, Diagnosen/Themen, Beobachtungen, Berichte – pseudonymisiert über Kürzel | **potenziell Gesundheitsdaten von Kindern, Art. 9 DSGVO** |
| Nutzungszähler (`ai_usage`) | Nutzer-ID, Zeitpunkt, Werkzeug (ohne Inhalte) | Missbrauchs- und Kostenschutz |
| Anmeldesitzung | Zugriffstoken im **localStorage** des Browsers (kein Cookie) | technisch notwendig |
| Sprachwahl | `motorika-lang` = `de`/`fr` im **localStorage** (nur wenn die Person die Sprache wählt) | von der Person gewünschte Funktion, kein Personenbezug |

**Architektur (Stand: statische Version):** Die Webseite ist ein reiner statischer Export (HTML/JS) auf GitHub Pages und verarbeitet selbst keine Daten auf einem Server. Der Browser spricht direkt mit **Supabase in Frankfurt** (Datenbank + Auth, abgesichert durch RLS). KI-Anfragen laufen über die **Supabase Edge Function `ai`**, die gezielt in **eu-central-1 (Frankfurt)** aufgerufen wird; nur dort liegen die KI-Schlüssel.

**Pseudonymisierte Daten bleiben personenbezogene Daten** (Erwägungsgrund 26). Diagnosen wie DCD, ADHS oder Autismus sind Gesundheitsdaten, auch wenn nur ein Kürzel verwendet wird.

---

## 2. Rollen klären

- [ ] **Profi-Konto:** Der Betreiber von Motorika ist **Verantwortlicher** für die Kontodaten der Fachkräfte (Art. 6 Abs. 1 lit. b DSGVO – Vertrag).
- [ ] **Daten über Klient:innen (Kinder):** Die **Fachkraft ist Verantwortliche** (Art. 4 Nr. 7). Motorika verarbeitet diese Daten **im Auftrag** und ist **Auftragsverarbeiter** (Art. 28).
- [ ] **Angestellte Fachkräfte** (z. B. in einem Kompetenzzentrum, einer Gemeinde, einer Maison Relais, einer Praxis): Verantwortlich ist in der Regel **der Arbeitgeber bzw. die Einrichtung**, nicht die einzelne Person → AVV mit der Einrichtung schließen und klären, ob die Nutzung dort erlaubt ist.
- [ ] **AVV mit allen Fachkräften / Einrichtungen** als Teil der Nutzungsbedingungen (Art. 28 Abs. 3): Gegenstand, Dauer, Art und Zweck, Datenkategorien, Weisungsgebundenheit, Vertraulichkeit, TOMs, Unterauftragsverarbeiter, Unterstützung bei Betroffenenrechten, Löschung/Rückgabe, Nachweise und Kontrollen.
- [ ] Liste der **Unterauftragsverarbeiter** veröffentlichen und Änderungen vorab ankündigen (Widerspruchsmöglichkeit).
- [ ] Rechtsgrundlage der Fachkraft für Gesundheitsdaten dokumentieren (typisch Art. 9 Abs. 2 lit. h i. V. m. Abs. 3 – Verarbeitung durch Berufsgeheimnisträger:innen; in Luxemburg Berufsgeheimnis nach Art. 458 Code pénal). Dies ist Sache der Fachkraft; Motorika sollte in Hilfetexten darauf hinweisen.

---

## 3. Verträge mit Dienstleistern (AVV / DPA)

- [ ] **Supabase** (Datenbank, Auth): Projekt in der Region **Frankfurt (eu-central-1)** anlegen. DPA von Supabase abschließen (über Dashboard/Legal-Seite anfordern bzw. unterzeichnen). Supabase Inc. ist ein US-Unternehmen → Standardvertragsklauseln (SCC) im DPA prüfen, Unterauftragsverarbeiter (u. a. AWS) dokumentieren.
- [ ] **KI-Anbieter** – eine der beiden Varianten:
  - [ ] **AWS Bedrock (empfohlen für Gesundheitsdaten):** AWS-Vertrag mit dem AWS-DPA (in den AWS Service Terms enthalten, Vertragspartner für EU-Kunden in der Regel Amazon Web Services EMEA SARL, Luxemburg). Region **eu-central-1 (Frankfurt)** fest einstellen (`AWS_REGION=eu-central-1`). Falls ein Modell nur über ein *Cross-Region-Inferenzprofil* verfügbar ist, ausschließlich **EU-Profile** verwenden. Laut AWS werden Prompts und Antworten bei Bedrock nicht gespeichert und nicht für das Training verwendet – aktuell prüfen und dokumentieren.
  - [ ] **Anthropic API (direkt):** Commercial Terms und **DPA von Anthropic** abschließen. Anthropic PBC sitzt in den USA → **Drittlandübermittlung** (Art. 44 ff.): prüfen, ob eine Zertifizierung unter dem EU-US Data Privacy Framework besteht; andernfalls Standardvertragsklauseln + Transfer Impact Assessment. Aufbewahrungsfristen des Anbieters (z. B. für Missbrauchserkennung) dokumentieren; ggf. Zero-Data-Retention vereinbaren. Für Gesundheitsdaten von Kindern ist diese Variante deutlich schwerer zu rechtfertigen – **Bedrock in der EU bevorzugen**.
- [ ] **Hoster: GitHub Pages** (GitHub Inc., USA; Tochter von Microsoft). Beim Abruf der Seite verarbeitet GitHub die **IP-Adressen der Besucher:innen** (Server-Logs, Sicherheit). Rechtsgrundlage: berechtigtes Interesse an einer sicheren Auslieferung (Art. 6 Abs. 1 lit. f). **Drittlandübermittlung**: prüfen, ob GitHub unter dem **EU-US Data Privacy Framework** zertifiziert ist (über Microsoft), sonst Standardvertragsklauseln; Vertragslage dokumentieren (GitHub Privacy Statement; ein DPA steht i. d. R. nur mit kostenpflichtigen Verträgen zur Verfügung). Die statische Seite selbst speichert nichts. **Alternative für strengste Anforderungen:** gleichen `out/`-Ordner bei einem EU-Hoster mit AVV ausliefern.
- [ ] **Supabase Edge Functions**: Teil des Supabase-DPA. Aufruf erzwingt die Region `eu-central-1` (`FunctionRegion.EuCentral1`); in den Funktions-Logs stehen nur Metadaten, **keine Prompts** (der Code protokolliert keine Inhalte).
- [ ] **E-Mail-Versand** (Bestätigungs- und Anmeldelinks): Der eingebaute Supabase-Mailversand ist nur für Tests gedacht. Für den Betrieb eigenen SMTP-Dienst (möglichst EU-Anbieter) in Supabase hinterlegen und AVV schließen.
- [ ] Alle Verträge, Versionen und Datum der Unterzeichnung ablegen.

---

## 4. Datenschutz-Folgenabschätzung (DSFA / DPIA)

- [ ] **DSFA nach Art. 35 durchführen (dringend empfohlen).** Gründe: Gesundheitsdaten (Art. 9), Daten von Kindern (schutzbedürftige Personen), Einsatz neuer Technologien (generative KI), mögliche Drittlandübermittlung.
- [ ] Liste der CNPD zu Verarbeitungen, die eine DSFA erfordern, prüfen.
- [ ] Inhalte: systematische Beschreibung, Notwendigkeit und Verhältnismäßigkeit, Risiken für Betroffene (z. B. Re-Identifizierung über Kontext, Fehlinformationen durch KI, unbefugter Zugriff), geplante Abhilfemaßnahmen (siehe TOMs).
- [ ] Bei verbleibendem hohem Risiko: vorherige Konsultation der CNPD (Art. 36).
- [ ] DSFA bei wesentlichen Änderungen (neuer KI-Anbieter, neue Funktionen wie Förderpläne pro Kind) aktualisieren.

---

## 5. Verzeichnis von Verarbeitungstätigkeiten (Art. 30)

- [ ] **Als Verantwortlicher** (Kontodaten, Einwilligungsnachweise, Nutzungszähler, Support).
- [ ] **Als Auftragsverarbeiter** (Art. 30 Abs. 2): Kategorien der Verarbeitungen im Auftrag der Fachkräfte, Unterauftragsverarbeiter, Drittlandübermittlungen, TOMs.
- [ ] Pro Verarbeitung: Zweck, Rechtsgrundlage, Datenkategorien, Betroffene, Empfänger, Löschfristen, TOMs.

---

## 6. Technische und organisatorische Maßnahmen (Art. 32)

Bereits im Code umgesetzt (Stand Prototyp) – vor Livegang verifizieren:

- [x] **EU-Region** für Datenbank (Anleitung im README), Edge Function in Frankfurt und optional KI über Bedrock eu-central-1.
- [x] **Row Level Security** auf allen Tabellen: Jede Fachkraft sieht ausschließlich eigene Daten (`auth.uid() = user_id`); der Übungskatalog ist nur lesend öffentlich.
- [x] Nutzer:innen können ihren Tarif (`profiles.plan`) nicht selbst ändern (Spaltenrechte).
- [x] **PII-Filter serverseitig (Edge Function) vor jeder KI-Anfrage:** E-Mail-Adressen, Telefonnummern, Datumsangaben (z. B. Geburtsdaten), luxemburgische Matrikelnummern (13 Ziffern), IBAN und typische Namensmuster werden maskiert; die Fachkraft wird informiert.
- [x] **Kürzel statt Namen** in der Dokumentation (Formularprüfung).
- [x] **Keine Protokollierung von Prompts oder Ergebnissen** (die Edge Function loggt nur Fehlertypen).
- [x] **JWT-Prüfung in der Edge Function**; alle DB-Zugriffe der Funktion laufen mit dem JWT der Person (RLS), **kein service_role-Key**.
- [x] **CORS** der Edge Function nur für `https://margorior.github.io` und localhost (erweiterbar per Secret `ALLOWED_ORIGINS`).
- [x] **Ratenbegrenzung** der KI-Anfragen pro Nutzer:in und Tag (Secret `AI_DAILY_LIMIT` der Edge Function).
- [x] **KI-Schlüssel nur als Supabase-Secrets der Edge Function**, nie im Browser oder im Repository. Im Browser liegt nur der öffentliche anon-Key (Schutz durch RLS).
- [x] **Content-Security-Policy** und **Referrer-Policy** als `<meta>`-Tags (GitHub Pages erlaubt keine eigenen HTTP-Header). HTTPS erzwingt GitHub Pages; `github.io` steht auf der HSTS-Preload-Liste.
- [ ] Einschränkung dokumentieren: `frame-ancestors`/X-Frame-Options, Permissions-Policy und nosniff sind auf GitHub Pages **nicht** setzbar. Wer sie braucht: eigenen Hoster/Proxy (z. B. EU-CDN) vor `out/` schalten.
- [x] **Keine Cookies.** Die Anmeldesitzung liegt im localStorage (technisch notwendig). Keine Analyse- oder Marketing-Tools, keine externen Skripte.
- [x] **Selbst gehostete Schriften** (next/font) – kein Abruf von Google-Servern (vgl. LG München I, Urteil vom 20.01.2022, Az. 3 O 17493/20).
- [x] **Automatische Löschung** abgelaufener Ergebnisse (Funktion + `pg_cron`-Job).
- [x] **Export und Kontolöschung** per Selbstbedienung im Datenschutz-Center.

Organisatorisch noch zu erledigen:

- [ ] Verschlüsselung at rest/in transit bei allen Anbietern bestätigen lassen (Supabase/AWS: Standard).
- [ ] **Multi-Faktor-Authentifizierung** für alle Admin-Zugänge (Supabase-Dashboard, AWS, Hoster, Domain, GitHub).
- [ ] Zugriff auf Produktionsdaten auf das Nötigste beschränken; Service-Role-Key nicht im Code verwenden.
- [ ] Backups und Wiederherstellung testen (Point-in-Time-Recovery bei Supabase prüfen); Löschfristen auch für Backups dokumentieren.
- [ ] Abhängigkeiten aktuell halten (`npm audit`), Sicherheitsupdates einplanen.
- [ ] Prozess für **Datenschutzverletzungen**: Meldung an die CNPD binnen **72 Stunden** (Art. 33), Information der Verantwortlichen (Fachkräfte) unverzüglich (Art. 33 Abs. 2), ggf. Benachrichtigung Betroffener (Art. 34).
- [ ] Vertraulichkeitsverpflichtung für alle Personen mit Zugriff.
- [ ] Optional: Benennung eines/einer Datenschutzbeauftragten prüfen (Art. 37 – bei umfangreicher Verarbeitung von Gesundheitsdaten als Kerntätigkeit wahrscheinlich erforderlich).

---

## 7. Speicherdauer und Löschung

- [x] **Ergebnisse (`generations`)**: automatische Löschung nach **30, 90 oder 365 Tagen** (Einstellung im Datenschutz-Center, Standard 365). **Vorlagen** sind ausgenommen und bleiben bis zur manuellen Löschung.
- [x] **Nutzungszähler (`ai_usage`)**: Löschung nach 30 Tagen.
- [x] **Konto, Profil, Einwilligungen**: bis zur Kontolöschung; bei Löschung werden alle verknüpften Daten per Kaskade entfernt.
- [ ] **`pg_cron` aktivieren** (Supabase → Database → Extensions) und prüfen, dass der tägliche Lösch-Job läuft (siehe Migration `0001_init.sql`).
- [ ] Entscheiden, ob Einwilligungsnachweise nach Kontolöschung für einen begrenzten Zeitraum aufbewahrt werden müssen (Nachweispflicht vs. Datenminimierung) – derzeit werden sie mitgelöscht.
- [ ] Standard-Aufbewahrungsdauer kritisch prüfen (kürzer = datenschutzfreundlicher; z. B. 90 Tage als Voreinstellung).

---

## 8. Rechte der betroffenen Personen (Art. 12–22)

- [x] **Auskunft / Datenübertragbarkeit (Art. 15, 20):** JSON-Export aller Kontodaten im Datenschutz-Center.
- [x] **Löschung (Art. 17):** Konto inkl. aller Inhalte sofort löschbar (Bestätigung per Eingabe).
- [x] **Berichtigung (Art. 16):** Ergebnisse können gelöscht und neu erstellt werden; Profilfelder anpassbar (Erweiterung: Profil-Formular).
- [ ] Kontaktweg für Anfragen in Datenschutzerklärung angeben (`[E-MAIL]`), Bearbeitung binnen eines Monats sicherstellen.
- [ ] **Rechte der Kinder bzw. Eltern:** Anfragen zu Klient:innendaten richten sich an die Fachkraft (Verantwortliche); Motorika unterstützt technisch (Art. 28 Abs. 3 lit. e).
- [ ] Hinweis auf das **Beschwerderecht bei der CNPD**.

---

## 9. Cookies und Tracking

- [x] Es werden **keine Cookies** gesetzt. Für die Anmeldung speichert Supabase Auth die Sitzung im **localStorage** des Browsers. Auch das ist ein Zugriff auf das Endgerät im Sinne der ePrivacy-Regeln, aber **technisch unbedingt erforderlich** für den ausdrücklich gewünschten Dienst (Art. 4 Abs. 3 lit. e der luxemburgischen Loi du 30 mai 2005) → **keine Einwilligung, kein Banner**. Die **Sprachwahl** (`de`/`fr`) wird ebenfalls im localStorage gemerkt, sobald jemand die Sprache umschaltet – eine ausdrücklich gewünschte Funktion ohne Personenbezug, kein Cookie. Darüber hinaus wird im Elternbereich und ohne Anmeldung nichts gespeichert.
- [x] Keine Analyse-, Werbe- oder Social-Media-Dienste, keine Einbettungen von Drittanbietern.
- [ ] Bei jeder künftigen Erweiterung (z. B. Bezahldienst Stripe, Support-Chat, Statistik) neu bewerten: Einwilligung erforderlich? Datenschutzerklärung und AVV anpassen.

---

## 10. Transparenz und Texte

- [ ] **Datenschutzerklärung** (`/de/datenschutz/` und `/fr/datenschutz/`, Inhalte in `src/content/legal/{de,fr}/`) in **beiden Sprachen** vervollständigen: Platzhalter `[NAME]`, `[ADRESSE]`, `[E-MAIL]`, `[RCS-NUMMER]`, `[DATUM]` ersetzen; tatsächlich genutzten KI-Anbieter eintragen (Bedrock oder Anthropic).
- [ ] **Impressum / Mentions légales** (`/de/impressum/`, `/fr/impressum/`) vervollständigen; bei Änderungen beide Sprachfassungen gleich halten.
- [ ] **Nutzungsbedingungen + AVV** für Fachkräfte erstellen (inkl. Hinweis: keine Namen, keine identifizierenden Daten, fachliche Prüfung der KI-Ergebnisse).
- [ ] Hinweise zur **KI-Nutzung** (Transparenz; KI-Verordnung der EU beachten, insbesondere Transparenzpflichten für KI-generierte Inhalte).
- [ ] Einwilligungstexte versionieren; bei Änderung der Datenschutzerklärung Version in `consent_events` erhöhen und ggf. erneut bestätigen lassen.

---

## 11. Vor dem Livegang – Kurzliste

- [ ] Supabase-Projekt in Frankfurt, Migration und Seed ausgeführt, `pg_cron` aktiv
- [ ] Edge Function `ai` deployt, Secrets gesetzt, Aufruf aus `https://margorior.github.io/motorika/` getestet
- [ ] AVV/DPA mit Supabase und KI-Anbieter unterschrieben, Vertragslage mit GitHub (Pages) und E-Mail-Dienst dokumentiert
- [ ] KI über **Bedrock eu-central-1** konfiguriert (empfohlen)
- [ ] DSFA dokumentiert, Verzeichnis von Verarbeitungstätigkeiten angelegt
- [ ] Datenschutzerklärung, Impressum, Nutzungsbedingungen, AVV für Fachkräfte veröffentlicht
- [ ] MFA für alle Admin-Zugänge, Backup-Konzept, Breach-Prozess
- [ ] Rechtliche Prüfung durch eine Fachperson
