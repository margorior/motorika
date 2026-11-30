# Motorika – Konzept

> Arbeitstitel. Eine Web-App für Psychomotorik und Ergotherapie mit kostenlosem Elternbereich – entwickelt mit Blick auf die Praxis an Schulen in Luxemburg.

## Kernidee

Motorika besteht aus **zwei Bereichen**, die sich gegenseitig ergänzen:

1. **Elternbereich (kostenlos)** – alltagstaugliche, illustrierte Übungen für zu Hause, ohne Anmeldung und ohne persönliche Daten.
2. **Profi-Bereich (Abo)** – der **Motorika-Assistent** für Psychomotoriker:innen und Ergotherapeut:innen: Aus einem kurzen Kinderprofil entstehen passende Übungen, eine fertige Förderstunde, Arbeitsblätter, Material, Hausaufgaben und Berichte – in Minuten statt Stunden.

Beide Bereiche speisen sich aus **einer gemeinsamen, kuratierten Bibliothek** von 129 illustrierten Übungen (Grobmotorik, Feinmotorik, Psychomotorik/Wahrnehmung), jede auf Deutsch und Französisch, mit Altersgrenzen, Phasen, Material, Sicherheitshinweisen, Varianten (leichter/schwerer/Gruppe), Beobachtungskriterien und Anpassungen je Schwierigkeit.

Der Elternbereich ist ein eigenständiges, nützliches Angebot und dient zugleich als Schaufenster für den Profi-Bereich.

## 1. Elternbereich (kostenlos)

- Alle **elterngeeigneten Übungen** der Bibliothek mit Illustration, Schritt-für-Schritt-Anleitung und einer **Version für zu Hause**.
- Filter nach **Alter** (3–12 Jahre in Altersstufen), **Förderbereich** und **Kategorie** (Grobmotorik, Feinmotorik, Psychomotorik).
- Ton: warm, klar, ohne medizinische Versprechen.

## 2. Profi-Bereich (Abo)

### Einstieg: das Kinderprofil (kein Freitext)

Die Fachkraft füllt ein Formular in Schritten aus – mobil zuerst, mit klickbaren Chips und Karten:

1. **Das Kind** – Alter (3–12 Jahre, Monate optional), Kürzel (optional, nie ein Name), Schulstufe (optional)
2. **Schwierigkeiten** – 27 Probleme in lesbaren Familien, mehrere wählbar, eines als **Hauptproblem**; zu jedem Beschreibung, typische Anzeichen und Hinweis
3. **Förderziele** – aus den Problemen automatisch vorgeschlagen (Gewichtung), änderbar, bis zu **3 Prioritäten** in Reihenfolge
4. **Aktueller Stand** je Priorität – deutlich unter / etwas unter / altersgemäß → Schwierigkeitsgrad und Zielformulierungen
5. **Besonderheiten** – z. B. ermüdet schnell, sehr unruhig, ängstlich in der Bewegung, mag keine Berührung, geräuschempfindlich, braucht Vorhersehbarkeit, versteht Bilder besser als Worte, keine Sprünge; jede wirkt nachvollziehbar auf die Auswahl
6. **Thema** – 12 Themenwelten passend zum Alter oder „Überrasch mich“
7. **Rahmen** – Dauer, Einzel/Partner/Gruppe, Ort, vorhandenes Material (mit Vorauswahl je Ort) oder „nur ohne Material“

Profile können **pseudonymisiert gespeichert** und in der nächsten Sitzung wiederverwendet werden; zuletzt vorgeschlagene Übungen werden dann seltener vorgeschlagen.

### Der Motorika-Assistent (regelbasiert, im Browser)

Kein Sprachmodell, sondern eine **deterministische Empfehlungs-Engine** (`src/lib/engine`): gleiches Profil + gleicher Seed = gleiches Ergebnis, eine „andere Variante“ ändert nur den Seed.

1. **Gewichte:** Jedes Problem verteilt Gewichte auf Förderbereiche (Taxonomie), das Hauptproblem zählt doppelt, die gewählten Prioritäten kommen hinzu.
2. **Harte Filter:** Alter und Besonderheiten (z. B. keine Sprünge, keine Übungen mit Körperkontakt) – werden nie gelockert.
3. **Weiche Filter:** Ort, Sozialform, vorhandenes Material, Phase – werden nur schrittweise gelockert, wenn sonst zu wenig übrig bleibt (die Oberfläche zeigt fehlendes Material an).
4. **Bewertung:** Zielgewichte × Übungsprofil, Nähe zum Schwierigkeitsgrad, Intensität (ruhiger/aktiver), Anpassungen für die gewählten Probleme, Abwertung zuletzt genutzter Übungen, kleine Streuung über den Seed, Abwechslung der Förderbereiche.
5. **Zusammenstellung:** Einstieg ≈ 20 % mit Begrüßungsritual, Hauptteil ≈ 60 % mit 2–4 Übungen als Stationen der Themenwelt, Abschluss ≈ 20 % ruhig mit Reflexionsritual; Ziele aus Textbausteinen der Altersstufe, Material gesamt, Anpassungen, Sicherheit, Beobachtungskriterien, Hausaufgaben mit Elternbrief.

`npm run check-engine` prüft das Verhalten mit Hunderten zufälliger Profile.

### Ergebnis: „Vorschlag für K.M.“

| Reiter | Inhalt |
|---|---|
| **Empfohlene Übungen** | nach Relevanz, mit Illustration, Dauer, Begründung („Ziel: Gleichgewicht · angepasst an: DCD“), Anpassung für das Problem, leichter/schwerer, Ersetzen und „zur Stunde hinzufügen“ |
| **Stunde** | Themenwelt, Ziele, drei Phasen mit Stationen, Material, Beobachtung, Sicherheit; Varianten: andere Variante, ruhiger, aktiver, kürzer/länger |
| **Arbeitsblätter / Material** | passende Typen mit vorausgefüllten Links zu den Generatoren |
| **Hausaufgaben** | Übungen für zu Hause und Elternbrief |

Drucken, im Verlauf speichern, „Profil ändern“ (zurück zum vorausgefüllten Formular).

### Weitere Werkzeuge (Auswahlformulare, Start auch von einem gespeicherten Profil)

| Werkzeug | Ergebnis |
|---|---|
| **Suche nach Problem** | Aktivitäten, Spiele, Arbeitsblätter, Material, Beschreibung des Problems mit Anzeichen und Hinweis – ausdrücklich als Anregung, nicht als Diagnose |
| **Arbeitsblattgenerator** | Druckfertige A4-Blätter (Schwung, Schneiden, Punkt-zu-Punkt, Labyrinth, Muster, Spiegeln, Nachfahren, Wahrnehmung, Konzentration); Titel und Anweisung aus Thema und Blatttyp |
| **Materialgenerator** | Bewegungswürfel, Stationskarten, Bildkarten, Memory, Domino, Würfelspiel, Urkunde, Belohnungskarten, Wochenplan – mit den Illustrationen der Bibliothek |
| **Berichte** | je Förderbereich Stand + Entwicklung + optionale Notiz → Text für das Team oder für die Eltern, Formulierungsvarianten, frei bearbeitbar |
| **Bibliothek** | alle 129 Übungen, filterbar nach Bereich, Problem, Alter, Phase, Ort, Material, Sozialform, mit vollständiger Übungsseite |

## Besonderheit

- **Verbindung von Psychomotorik und Ergotherapie**: Beide Disziplinen werden zusammengedacht; die Inhalte sind anschlussfähig für beide Berufsgruppen.
- **Nah an der Praxis in der Schule**: kurze Einheiten, wenig Material, Gruppen- und Einzelsetting, klare Beobachtungskriterien und Hinweise für die Zusammenarbeit mit Lehrkräften und Eltern.
- **Nachvollziehbar statt Blackbox**: Jeder Vorschlag sagt, warum er gewählt wurde; Inhalte sind fachlich kuratiert und geprüft.
- **Datenschutz als Grundprinzip**: Berechnung im Browser, Kürzel statt Namen, Speicherung nur auf Wunsch und in der EU, keine Tracker.

## Mögliche Erweiterungen

- **Verlaufsplanung über mehrere Wochen** (aufeinander aufbauende Stunden je Profil)
- **Individuelle Förderpläne** pro Kind (pseudonymisiert)
- **Austausch von Vorlagen** zwischen Therapeut:innen
- **Bibliothek erweitern** (weitere Übungen, Themenwelten, Sprachen: Luxemburgisch, Englisch)

## Hauptnutzen

Fachkräfte erhalten in **wenigen Minuten** vollständige Stundenpläne oder druckfertige Arbeitsblätter. Das spart viel Vorbereitungszeit – Zeit, die wieder den Kindern zugutekommt. Die fachliche Verantwortung und Entscheidung bleibt jederzeit bei der Fachkraft.
