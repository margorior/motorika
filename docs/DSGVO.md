# DSGVO-Checkliste für Motorika

> **Wichtiger Hinweis:** Dieses Dokument ist eine technische und organisatorische Arbeitshilfe, **keine Rechtsberatung**. Es ersetzt nicht die Prüfung durch eine Datenschutzbeauftragte, einen Datenschutzbeauftragten oder eine auf Datenschutzrecht spezialisierte Anwaltskanzlei. Rechtslage und Anbieterbedingungen ändern sich – vor dem Livegang alles aktuell prüfen.

Zuständige Aufsichtsbehörde in Luxemburg: **CNPD – Commission nationale pour la protection des données**, 15, Boulevard du Jazz, L-4370 Belvaux, [cnpd.public.lu](https://cnpd.public.lu). Nationales Begleitgesetz: Loi du 1er août 2018 portant organisation de la CNPD et mise en œuvre du RGPD.

---

## 1. Ausgangslage: Welche Daten fallen an?

| Bereich | Daten | Einordnung |
|---|---|---|
| Alle Seitenaufrufe | IP-Adresse, Zeitpunkt, angefragte URL, User-Agent – technisch beim Hoster **GitHub Pages** (GitHub Inc., USA) | Art. 6 Abs. 1 lit. f (Auslieferung, Sicherheit) |
| Elternbereich | darüber hinaus keine personenbezogenen Daten (kein Konto, keine Cookies, kein Tracking) | – |
| Elternplan (QR-Code/Link) | nur Übungsnummern im Fragment der Adresse (`#gm-001.fm-012`): kein Kürzel, kein Alter, keine Diagnose, keine Profil- oder Konto-ID; das Fragment wird vom Browser nicht an den Server gesendet und nirgends gespeichert. Die gewählten Übungsnummern liegen zusätzlich im pseudonymisierten Kinderprofil (`child_profiles.data.homePlan`). | – |
| Profi-Konto | E-Mail, Passwort-Hash (bei Supabase Auth), Anzeigename, Beruf, Sprache, Tarif, Aufbewahrungsdauer | „normale“ Daten, Art. 6 DSGVO |
| Einwilligungen | Zeitstempel und Version (Datenschutzerklärung, Verzicht auf identifizierende Kinderdaten) | Nachweispflicht Art. 7 Abs. 1 |
| **Gespeicherte Kinderprofile** (`child_profiles`) | Kürzel (z. B. „K.M.“, nie ein Name), Alter, Schulstufe (optional), Schwierigkeiten/Diagnosen, Förderziele mit Stand, Besonderheiten, Thema, Rahmen, zuletzt vorgeschlagene Übungen | **pseudonymisierte Gesundheitsdaten von Kindern, Art. 9 DSGVO** |
| Gespeicherte Ergebnisse (`generations`) | Stunden, Arbeitsblätter, Material, Berichte inkl. Notizen der Fachkraft – pseudonymisiert über Kürzel | **potenziell Gesundheitsdaten von Kindern, Art. 9 DSGVO** |
| Anmeldesitzung | Zugriffstoken im **localStorage** des Browsers (kein Cookie) | technisch notwendig |
| Sprachwahl | `motorika-lang` = `de`/`fr` im **localStorage** (nur wenn die Person die Sprache wählt) | von der Person gewünschte Funktion, kein Personenbezug |
| Demo-Modus | Kinderprofile nur im **localStorage** des Browsers (`motorika-child-profiles`), keine Übertragung | liegt allein auf dem Gerät der Person |

**Architektur (Stand: statische Version):** Die Webseite ist ein reiner statischer Export (HTML/JS) auf GitHub Pages und verarbeitet selbst keine Daten auf einem Server. Der Browser spricht direkt mit **Supabase in Frankfurt** (Datenbank + Auth, abgesichert durch RLS). Die Vorschläge (Übungen, Stunden, Arbeitsblätter, Material, Berichte) erzeugt der **Motorika-Assistent**: eine regelbasierte, deterministische Engine, die **vollständig im Browser** auf der mitgelieferten Übungsbibliothek rechnet. Für die Erstellung der Vorschläge werden **keine Daten an Dritte** übermittelt.

**Pseudonymisierte Daten bleiben personenbezogene Daten** (Erwägungsgrund 26). Diagnosen wie DCD, ADHS oder Autismus sind Gesundheitsdaten, auch wenn nur ein Kürzel verwendet wird.

---

## 2. Rollen klären

- [ ] **Profi-Konto:** Der Betreiber von Motorika ist **Verantwortlicher** für die Kontodaten der Fachkräfte (Art. 6 Abs. 1 lit. b DSGVO – Vertrag).
- [ ] **Daten über Klient:innen (Kinder):** Die **Fachkraft ist Verantwortliche** (Art. 4 Nr. 7). Motorika verarbeitet diese Daten (gespeicherte Kinderprofile und Ergebnisse) **im Auftrag** und ist **Auftragsverarbeiter** (Art. 28).
- [ ] **Angestellte Fachkräfte** (z. B. in einem Kompetenzzentrum, einer Gemeinde, einer Maison Relais, einer Praxis): Verantwortlich ist in der Regel **der Arbeitgeber bzw. die Einrichtung**, nicht die einzelne Person → AVV mit der Einrichtung schließen und klären, ob die Nutzung dort erlaubt ist.
- [ ] **AVV mit allen Fachkräften / Einrichtungen** als Teil der Nutzungsbedingungen (Art. 28 Abs. 3): Gegenstand, Dauer, Art und Zweck, Datenkategorien, Weisungsgebundenheit, Vertraulichkeit, TOMs, Unterauftragsverarbeiter, Unterstützung bei Betroffenenrechten, Löschung/Rückgabe, Nachweise und Kontrollen.
- [ ] Liste der **Unterauftragsverarbeiter** veröffentlichen und Änderungen vorab ankündigen (Widerspruchsmöglichkeit). Aktuell: Supabase (Frankfurt), GitHub Pages (Auslieferung der statischen Seite), E-Mail-Dienst für Anmeldelinks.
- [ ] Rechtsgrundlage der Fachkraft für Gesundheitsdaten dokumentieren (typisch Art. 9 Abs. 2 lit. h i. V. m. Abs. 3 – Verarbeitung durch Berufsgeheimnisträger:innen; in Luxemburg Berufsgeheimnis nach Art. 458 Code pénal). Dies ist Sache der Fachkraft; Motorika sollte in Hilfetexten darauf hinweisen.

---

## 3. Verträge mit Dienstleistern (AVV / DPA)

- [ ] **Supabase** (Datenbank, Auth): Projekt in der Region **Frankfurt (eu-central-1)** anlegen. DPA von Supabase abschließen (über Dashboard/Legal-Seite anfordern bzw. unterzeichnen). Supabase Inc. ist ein US-Unternehmen → Standardvertragsklauseln (SCC) im DPA prüfen, Unterauftragsverarbeiter (u. a. den Betreiber des Rechenzentrums) dokumentieren.
- [ ] **Hoster: GitHub Pages** (GitHub Inc., USA; Tochter von Microsoft). Beim Abruf der Seite verarbeitet GitHub die **IP-Adressen der Besucher:innen** (Server-Logs, Sicherheit). Rechtsgrundlage: berechtigtes Interesse an einer sicheren Auslieferung (Art. 6 Abs. 1 lit. f). **Drittlandübermittlung**: prüfen, ob GitHub unter dem **EU-US Data Privacy Framework** zertifiziert ist (über Microsoft), sonst Standardvertragsklauseln; Vertragslage dokumentieren (GitHub Privacy Statement; ein DPA steht i. d. R. nur mit kostenpflichtigen Verträgen zur Verfügung). Die statische Seite selbst speichert nichts. **Alternative für strengste Anforderungen:** gleichen `out/`-Ordner bei einem EU-Hoster mit AVV ausliefern.
- [ ] **E-Mail-Versand** (Bestätigungs- und Anmeldelinks): Der eingebaute Supabase-Mailversand ist nur für Tests gedacht. Für den Betrieb eigenen SMTP-Dienst (möglichst EU-Anbieter) in Supabase hinterlegen und AVV schließen.
- [ ] Alle Verträge, Versionen und Datum der Unterzeichnung ablegen.

---

## 4. Datenschutz-Folgenabschätzung (DSFA / DPIA)

- [ ] **DSFA nach Art. 35 durchführen (dringend empfohlen).** Gründe: Gesundheitsdaten (Art. 9), Daten von Kindern (schutzbedürftige Personen), gespeicherte Profile, die über mehrere Sitzungen wiederverwendet werden, mögliche Drittlandübermittlung (Hoster, Mutterkonzerne).
- [ ] Liste der CNPD zu Verarbeitungen, die eine DSFA erfordern, prüfen.
- [ ] Inhalte: systematische Beschreibung, Notwendigkeit und Verhältnismäßigkeit, Risiken für Betroffene (z. B. Re-Identifizierung über Kürzel + Kontext, unbefugter Zugriff, fachlich unpassende Vorschläge), geplante Abhilfemaßnahmen (siehe TOMs). Vorteil der Architektur: die Vorschläge werden lokal berechnet, Profildaten verlassen den Browser nur beim ausdrücklichen Speichern (Richtung Supabase EU).
- [ ] Bei verbleibendem hohem Risiko: vorherige Konsultation der CNPD (Art. 36).
- [ ] DSFA bei wesentlichen Änderungen (neue Dienstleister, neue Datenkategorien, Förderpläne über längere Zeit) aktualisieren.

---

## 5. Verzeichnis von Verarbeitungstätigkeiten (Art. 30)

- [ ] **Als Verantwortlicher** (Kontodaten, Einwilligungsnachweise, Support).
- [ ] **Als Auftragsverarbeiter** (Art. 30 Abs. 2): gespeicherte Kinderprofile, gespeicherte Ergebnisse im Auftrag der Fachkräfte, Unterauftragsverarbeiter, Drittlandübermittlungen, TOMs.
- [ ] Pro Verarbeitung: Zweck, Rechtsgrundlage, Datenkategorien, Betroffene, Empfänger, Löschfristen, TOMs.

---

## 6. Technische und organisatorische Maßnahmen (Art. 32)

Bereits im Code umgesetzt (Stand Prototyp) – vor Livegang verifizieren:

- [x] **EU-Region** für Datenbank und Auth (Anleitung im README).
- [x] **Lokale Berechnung:** Der Motorika-Assistent (`src/lib/engine`) läuft im Browser; Profilangaben werden für Vorschläge nicht übertragen.
- [x] **Strukturiertes Formular statt Freitext:** Das Kinderprofil besteht aus Auswahlfeldern (Alter, Schwierigkeiten, Ziele, Besonderheiten, Rahmen). Nur das Kürzel ist ein Textfeld und akzeptiert ausschließlich Initialen (z. B. „K.M.“, max. 4 Buchstaben).
- [x] **Speichern nur auf ausdrücklichen Wunsch:** Ein Kinderprofil wird nur gespeichert, wenn die Fachkraft „Profil speichern“ wählt; Liste „Meine Kinder (Kürzel)“ mit Löschen je Profil.
- [x] **Row Level Security** auf allen Tabellen, auch `child_profiles`: Jede Fachkraft sieht und ändert ausschließlich eigene Zeilen (`auth.uid() = user_id`, Policies für select/insert/update/delete). Spaltenrechte begrenzen, was der Client schreiben darf.
- [x] Nutzer:innen können ihren Tarif (`profiles.plan`) nicht selbst ändern (Spaltenrechte).
- [x] **PII-Filter im Browser vor dem Speichern:** Freitext-Notizen (z. B. Beobachtungen in Berichten) werden vor dem Speichern gefiltert – E-Mail-Adressen, Telefonnummern, Datumsangaben (z. B. Geburtsdaten), luxemburgische Matrikelnummern (13 Ziffern), IBAN und typische Namensmuster werden maskiert; die Fachkraft sieht einen Hinweis.
- [x] **Kürzel statt Namen** in Profilen und Dokumentation (Formularprüfung).
- [x] Im Browser liegt nur der öffentliche anon-Key (Schutz durch RLS); es gibt keine geheimen Schlüssel in der App.
- [x] **Content-Security-Policy** und **Referrer-Policy** als `<meta>`-Tags (GitHub Pages erlaubt keine eigenen HTTP-Header). HTTPS erzwingt GitHub Pages; `github.io` steht auf der HSTS-Preload-Liste.
- [ ] Einschränkung dokumentieren: `frame-ancestors`/X-Frame-Options, Permissions-Policy und nosniff sind auf GitHub Pages **nicht** setzbar. Wer sie braucht: eigenen Hoster/Proxy (z. B. EU-CDN) vor `out/` schalten.
- [x] **Keine Cookies.** Die Anmeldesitzung liegt im localStorage (technisch notwendig). Keine Analyse- oder Marketing-Tools, keine externen Skripte.
- [x] **Selbst gehostete Schriften** (next/font) – kein Abruf von Google-Servern (vgl. LG München I, Urteil vom 20.01.2022, Az. 3 O 17493/20).
- [x] **Automatische Löschung** abgelaufener Ergebnisse und lange nicht benutzter Kinderprofile (Funktion `purge_expired_data()` + `pg_cron`-Job).
- [x] **Export und Kontolöschung** per Selbstbedienung im Datenschutz-Center, einschließlich der Kinderprofile.

Organisatorisch noch zu erledigen:

- [ ] Verschlüsselung at rest/in transit bei allen Anbietern bestätigen lassen (Supabase: Standard).
- [ ] **Multi-Faktor-Authentifizierung** für alle Admin-Zugänge (Supabase-Dashboard, Hoster, Domain, GitHub).
- [ ] Zugriff auf Produktionsdaten auf das Nötigste beschränken; Service-Role-Key nicht im Code verwenden.
- [ ] Backups und Wiederherstellung testen (Point-in-Time-Recovery bei Supabase prüfen); Löschfristen auch für Backups dokumentieren.
- [ ] Abhängigkeiten aktuell halten (`npm audit`), Sicherheitsupdates einplanen.
- [ ] Prozess für **Datenschutzverletzungen**: Meldung an die CNPD binnen **72 Stunden** (Art. 33), Information der Verantwortlichen (Fachkräfte) unverzüglich (Art. 33 Abs. 2), ggf. Benachrichtigung Betroffener (Art. 34).
- [ ] Vertraulichkeitsverpflichtung für alle Personen mit Zugriff.
- [ ] Optional: Benennung eines/einer Datenschutzbeauftragten prüfen (Art. 37 – bei umfangreicher Verarbeitung von Gesundheitsdaten als Kerntätigkeit wahrscheinlich erforderlich).

---

## 7. Speicherdauer und Löschung

- [x] **Ergebnisse (`generations`)**: automatische Löschung nach **30, 90 oder 365 Tagen** (Einstellung im Datenschutz-Center, Standard 365). **Vorlagen** sind ausgenommen und bleiben bis zur manuellen Löschung.
- [x] **Kinderprofile (`child_profiles`)**: automatische Löschung, wenn ein Profil länger als die eingestellte Aufbewahrungsdauer (**30, 90 oder 365 Tage**) **nicht benutzt** wurde (gezählt ab der letzten Änderung bzw. Nutzung, `updated_at`). Jederzeit einzeln löschbar.
- [x] **Konto, Profil, Einwilligungen**: bis zur Kontolöschung; bei Löschung werden alle verknüpften Daten (inkl. Kinderprofile) entfernt (`delete_my_account()` + Kaskade).
- [x] **Demo-Modus:** Kinderprofile liegen nur im localStorage des Browsers und lassen sich dort löschen (bzw. über die Browserdaten).
- [x] Die früheren Tabellen für Nutzungszähler und den Datenbank-Übungskatalog wurden mit Migration `0003_remove_ai.sql` entfernt.
- [ ] **`pg_cron` aktivieren** (Supabase → Database → Extensions) und prüfen, dass der tägliche Lösch-Job läuft (siehe Migration `0001_init.sql`; `0003` erweitert die Funktion).
- [ ] Entscheiden, ob Einwilligungsnachweise nach Kontolöschung für einen begrenzten Zeitraum aufbewahrt werden müssen (Nachweispflicht vs. Datenminimierung) – derzeit werden sie mitgelöscht.
- [ ] Standard-Aufbewahrungsdauer kritisch prüfen (kürzer = datenschutzfreundlicher; z. B. 90 Tage als Voreinstellung).

---

## 8. Rechte der betroffenen Personen (Art. 12–22)

- [x] **Auskunft / Datenübertragbarkeit (Art. 15, 20):** JSON-Export aller Kontodaten im Datenschutz-Center (Profil, Einwilligungen, Ergebnisse, Kinderprofile).
- [x] **Löschung (Art. 17):** Konto inkl. aller Inhalte sofort löschbar (Bestätigung per Eingabe); Kinderprofile auch einzeln.
- [x] **Berichtigung (Art. 16):** Kinderprofile sind jederzeit bearbeitbar; Ergebnisse können gelöscht und neu erstellt werden.
- [ ] Kontaktweg für Anfragen in Datenschutzerklärung angeben (`[E-MAIL]`), Bearbeitung binnen eines Monats sicherstellen.
- [ ] **Rechte der Kinder bzw. Eltern:** Anfragen zu Klient:innendaten richten sich an die Fachkraft (Verantwortliche); Motorika unterstützt technisch (Art. 28 Abs. 3 lit. e).
- [ ] Hinweis auf das **Beschwerderecht bei der CNPD**.

---

## 9. Cookies und Tracking

- [x] Es werden **keine Cookies** gesetzt. Für die Anmeldung speichert Supabase Auth die Sitzung im **localStorage** des Browsers. Auch das ist ein Zugriff auf das Endgerät im Sinne der ePrivacy-Regeln, aber **technisch unbedingt erforderlich** für den ausdrücklich gewünschten Dienst (Art. 4 Abs. 3 lit. e der luxemburgischen Loi du 30 mai 2005) → **keine Einwilligung, kein Banner**. Die **Sprachwahl** (`de`/`fr`) wird ebenfalls im localStorage gemerkt, sobald jemand die Sprache umschaltet. Im Demo-Modus speichert der Browser Kinderprofile nur dann im localStorage, wenn die Person sie ausdrücklich speichert. Darüber hinaus wird im Elternbereich und ohne Anmeldung nichts gespeichert.
- [x] Keine Analyse-, Werbe- oder Social-Media-Dienste, keine Einbettungen von Drittanbietern.
- [ ] Bei jeder künftigen Erweiterung (z. B. Bezahldienst Stripe, Support-Chat, Statistik) neu bewerten: Einwilligung erforderlich? Datenschutzerklärung und AVV anpassen.

---

## 10. Transparenz und Texte

- [ ] **Datenschutzerklärung** (`/de/datenschutz/` und `/fr/datenschutz/`, Inhalte in `src/content/legal/{de,fr}/`) in **beiden Sprachen** vervollständigen: Platzhalter `[NAME]`, `[ADRESSE]`, `[E-MAIL]`, `[RCS-NUMMER]`, `[DATUM]` ersetzen.
- [ ] **Impressum / Mentions légales** (`/de/impressum/`, `/fr/impressum/`) vervollständigen; bei Änderungen beide Sprachfassungen gleich halten.
- [ ] **Nutzungsbedingungen + AVV** für Fachkräfte erstellen (inkl. Hinweis: keine Namen, keine identifizierenden Daten; die Vorschläge des Motorika-Assistenten sind Anregungen und ersetzen nicht die fachliche Einschätzung).
- [ ] Einwilligungstexte versionieren; bei Änderung der Datenschutzerklärung (z. B. neu: gespeicherte Kinderprofile) Version in `consent_events` erhöhen und ggf. erneut bestätigen lassen.

---

## 11. Vor dem Livegang – Kurzliste

- [ ] Supabase-Projekt in Frankfurt, Migrationen `0001`–`0003` ausgeführt, `pg_cron` aktiv
- [ ] Anmeldung und Speichern (Kinderprofil, Verlauf) aus `https://margorior.github.io/motorika/` getestet
- [ ] AVV/DPA mit Supabase unterschrieben, Vertragslage mit GitHub (Pages) und E-Mail-Dienst dokumentiert
- [ ] DSFA dokumentiert, Verzeichnis von Verarbeitungstätigkeiten angelegt
- [ ] Datenschutzerklärung, Impressum, Nutzungsbedingungen, AVV für Fachkräfte veröffentlicht
- [ ] MFA für alle Admin-Zugänge, Backup-Konzept, Breach-Prozess
- [ ] Rechtliche Prüfung durch eine Fachperson
