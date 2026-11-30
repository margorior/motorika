import Link from "next/link";
import { Placeholder, Prose } from "@/components/ui/prose";

// Datenschutzerklärung – Vorlage für Luxemburg (DSGVO, CNPD).
// Alle Platzhalter vor dem Livegang ersetzen. Keine Rechtsberatung.

export default function DatenschutzDe() {
  return (
    <Prose>
      <p>
        Der Schutz personenbezogener Daten – besonders von Kindern – hat für uns höchste
        Priorität. Motorika ist so gebaut, dass möglichst wenige Daten anfallen. Im Folgenden
        informieren wir Sie nach Art. 13 und 14 der Datenschutz-Grundverordnung (DSGVO) darüber,
        welche Daten wir verarbeiten, wofür und welche Rechte Sie haben.
      </p>

      <h2>1. Verantwortlicher</h2>
      <p>
        <Placeholder>[NAME]</Placeholder>
        <br />
        <Placeholder>[ADRESSE]</Placeholder>
        <br />
        Luxemburg
        <br />
        E-Mail: <Placeholder>[E-MAIL]</Placeholder>
        <br />
        RCS Luxembourg: <Placeholder>[RCS-NUMMER]</Placeholder>
      </p>
      <p>
        Datenschutzbeauftragte:r (falls benannt): <Placeholder>[NAME, E-MAIL]</Placeholder>
      </p>

      <h2>2. Überblick: zwei Bereiche, zwei Rollen</h2>
      <ul>
        <li>
          <strong>Elternbereich:</strong> frei zugänglich, ohne Anmeldung. Wir erheben dort keine
          personenbezogenen Daten über Sie oder Ihr Kind und setzen keine Cookies. Die Website
          ist eine statische Seite: Sie speichert selbst nichts auf einem eigenen Server.
        </li>
        <li>
          <strong>Profi-Bereich – Ihr Konto:</strong> Für die Kontodaten der registrierten
          Fachkräfte sind wir Verantwortlicher im Sinne der DSGVO.
        </li>
        <li>
          <strong>Profi-Bereich – Inhalte über Klient:innen:</strong> Gibt eine Fachkraft Angaben
          zu einem Kind ein (z. B. Alter, Schwierigkeiten, Förderziele, Beobachtungen) oder speichert
          ein Kinderprofil, ist die Fachkraft bzw. ihre
          Einrichtung Verantwortliche. Wir verarbeiten diese Angaben ausschließlich in ihrem
          Auftrag als Auftragsverarbeiter nach Art. 28 DSGVO auf Grundlage eines
          Auftragsverarbeitungsvertrags. Fragen zu diesen Daten richten Eltern bitte an die
          jeweilige Fachkraft.
        </li>
      </ul>

      <h2>3. Aufruf der Website (Hosting über GitHub Pages)</h2>
      <p>
        Die Website wird als statische Seite über <strong>GitHub Pages</strong> ausgeliefert,
        einen Dienst der GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107,
        USA. Beim Aufruf verarbeitet GitHub technisch notwendige Verbindungsdaten (insbesondere
        Ihre IP-Adresse, Zeitpunkt, aufgerufene Seite und Browsertyp), um die Seite
        auszuliefern und vor Angriffen zu schützen. Rechtsgrundlage ist unser berechtigtes
        Interesse an einer sicheren und zuverlässigen Bereitstellung (Art. 6 Abs. 1 lit. f
        DSGVO). Dabei können Daten in die USA übermittelt werden; GitHub stützt dies nach
        eigenen Angaben auf das EU-US Data Privacy Framework bzw. auf Standardvertragsklauseln
        (Art. 46 Abs. 2 lit. c DSGVO). Einzelheiten:{" "}
        <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener noreferrer" target="_blank">
          GitHub General Privacy Statement
        </a>
        . Die statische Website selbst speichert keine Daten; wir verwenden keine Analyse- oder
        Statistikdienste.
      </p>

      <h2>4. Registrierung und Anmeldung im Profi-Bereich</h2>
      <p>Für ein Konto verarbeiten wir:</p>
      <ul>
        <li>E-Mail-Adresse und Passwort (nur als verschlüsselter Hash gespeichert),</li>
        <li>optional einen Anzeigenamen sowie Ihren Beruf (Psychomotorik, Ergotherapie, andere),</li>
        <li>Sprache, Tarif und die gewählte Aufbewahrungsdauer,</li>
        <li>
          Zeitpunkt und Version Ihrer Bestätigungen bei der Registrierung (Kenntnisnahme dieser
          Datenschutzerklärung; Zusage, keine Namen oder identifizierenden Daten von Kindern
          einzugeben).
        </li>
      </ul>
      <p>
        Zweck ist die Bereitstellung des Kontos und der Profi-Werkzeuge. Rechtsgrundlage ist die
        Erfüllung des Nutzungsvertrags (Art. 6 Abs. 1 lit. b DSGVO); die Protokollierung der
        Bestätigungen dient der Erfüllung unserer Nachweispflichten (Art. 6 Abs. 1 lit. c und
        lit. f DSGVO). Für den Versand von Bestätigungs- und Anmeldelinks verwenden wir Ihre
        E-Mail-Adresse.
      </p>

      <h2>5. Kinderprofil, Vorschläge und gespeicherte Ergebnisse</h2>
      <p>
        Im Profi-Bereich beschreiben Sie ein Kind über ein Formular mit Auswahlfeldern (Alter,
        Schwierigkeiten, Förderziele mit aktuellem Stand, Besonderheiten, Thema und Rahmen der
        Stunde). Daraus erstellt der <strong>Motorika-Assistent</strong> Vorschläge (Übungen,
        Förderstunde, Arbeitsblätter, Material, Hausaufgaben, Berichte). Dabei gilt:
      </p>
      <ul>
        <li>
          <strong>Berechnung im Browser:</strong> Der Motorika-Assistent ist ein regelbasiertes
          Programm, das vollständig in Ihrem Browser auf der mitgelieferten Übungsbibliothek
          rechnet. Für die Vorschläge werden Ihre Angaben an niemanden übermittelt – auch nicht
          an uns.
        </li>
        <li>
          <strong>Kürzel statt Namen:</strong> Bitte geben Sie keine Namen, Geburtsdaten,
          Adressen, Schulnamen oder sonstige identifizierende Angaben ein. Für ein Kind ist
          ausschließlich ein Kürzel aus Initialen vorgesehen (z. B. „K.M.“).
        </li>
        <li>
          <strong>Gespeicherte Kinderprofile:</strong> Nur wenn Sie ein Profil ausdrücklich
          speichern, werden das Kürzel und die Formularangaben (pseudonymisierte, gesundheitsbezogene
          Angaben im Sinne von Art. 9 DSGVO) sowie die zuletzt vorgeschlagenen Übungen in Ihrem
          Konto gespeichert, damit Sie das Profil in der nächsten Sitzung wiederverwenden können.
          Nur Sie haben Zugriff darauf. Sie können jedes Profil jederzeit ändern oder löschen.
        </li>
        <li>
          <strong>Freitext-Notizen:</strong> Notizen (z. B. Beobachtungen in einem Bericht)
          werden vor dem Speichern in Ihrem Browser automatisch auf erkennbare E-Mail-Adressen,
          Telefonnummern, Datumsangaben, luxemburgische Matrikelnummern, IBAN und typische
          Namensangaben geprüft; diese werden entfernt, und Sie erhalten einen Hinweis.
        </li>
        <li>
          <strong>Verlauf:</strong> Ergebnisse werden nur gespeichert, wenn Sie dies wählen, und
          sind nur für Sie sichtbar.
        </li>
        <li>
          <strong>Demo-Modus:</strong> Ohne Konto werden gespeicherte Kinderprofile ausschließlich
          im lokalen Speicher Ihres Browsers abgelegt und nicht übertragen.
        </li>
      </ul>
      <p>
        Für Ihre eigenen Angaben ist Rechtsgrundlage Art. 6 Abs. 1 lit. b DSGVO. Soweit Sie
        Angaben über Klient:innen verarbeiten, die Gesundheitsdaten sein können (Art. 9 DSGVO),
        handeln wir als Auftragsverarbeiter nach Art. 28 DSGVO; die Rechtsgrundlage liegt bei
        der verantwortlichen Fachkraft (typischerweise Art. 9 Abs. 2 lit. h in Verbindung mit
        Abs. 3 DSGVO, Verarbeitung durch Personen, die dem Berufsgeheimnis unterliegen). Die
        Vorschläge sind fachliche Anregungen, keine Diagnose, und werden von der Fachkraft
        geprüft und angepasst.
      </p>

      <h2>6. Empfänger und Auftragsverarbeiter</h2>
      <p>
        Wir setzen sorgfältig ausgewählte Dienstleister ein, mit denen
        Auftragsverarbeitungsverträge nach Art. 28 DSGVO bestehen:
      </p>
      <ul>
        <li>
          <strong>Supabase</strong> (Supabase Inc., USA) – Datenbank und Anmeldung.
          Speicher- und Verarbeitungsort: Rechenzentrum in der EU (Frankfurt am Main, Region
          eu-central-1).
        </li>
        <li>
          <strong>Hosting der statischen Website:</strong> GitHub Inc., USA (GitHub Pages),
          siehe Abschnitt 3.
        </li>
        <li>
          <strong>E-Mail-Versand</strong> für Bestätigungs- und Anmeldelinks:{" "}
          <Placeholder>[E-MAIL-DIENST]</Placeholder>.
        </li>
      </ul>
      <p>Eine Weitergabe an sonstige Dritte, zu Werbezwecken oder ein Verkauf von Daten findet nicht statt.</p>

      <h2>7. Übermittlung in Drittländer</h2>
      <p>
        Wir speichern Ihre Daten in der EU. Einige Dienstleister haben ihren Sitz in den USA
        (GitHub Inc. für die Auslieferung der Website, Supabase Inc.). Soweit dabei eine Übermittlung oder ein Zugriff
        aus einem Drittland möglich ist, stützen wir diese auf einen Angemessenheitsbeschluss
        der EU-Kommission (EU-US Data Privacy Framework, sofern der Anbieter zertifiziert ist)
        oder auf Standardvertragsklauseln nach Art. 46 Abs. 2 lit. c DSGVO. Eine Kopie der
        Garantien erhalten Sie auf Anfrage.
      </p>

      <h2>8. Speicherdauer</h2>
      <ul>
        <li>
          <strong>Gespeicherte Ergebnisse:</strong> werden automatisch nach 30, 90 oder 365 Tagen
          gelöscht – je nach Ihrer Einstellung im Datenschutz-Center (Standard: 365 Tage).
        </li>
        <li>
          <strong>Vorlagen:</strong> bleiben gespeichert, bis Sie sie oder Ihr Konto löschen.
        </li>
        <li>
          <strong>Konto, Profil und Bestätigungen:</strong> bis zur Löschung Ihres Kontos.
        </li>
        <li>
          <strong>Gespeicherte Kinderprofile:</strong> werden automatisch gelöscht, wenn sie
          länger als die eingestellte Aufbewahrungsdauer (30, 90 oder 365 Tage) nicht benutzt
          wurden – gezählt ab der letzten Nutzung oder Änderung. Sie können jedes Profil jederzeit
          selbst löschen; mit Ihrem Konto werden alle Profile gelöscht.
        </li>
        <li>
          Gesetzliche Aufbewahrungspflichten (z. B. für Rechnungen nach Einführung des Abos)
          bleiben unberührt.
        </li>
      </ul>

      <h2>9. Cookies und lokaler Speicher</h2>
      <p>
        Wir setzen <strong>keine Cookies</strong>. Wenn Sie sich im Profi-Bereich anmelden,
        speichert die Anmeldung (Supabase Auth) Ihr Sitzungstoken im lokalen Speicher Ihres
        Browsers (localStorage), damit Sie angemeldet bleiben. Das ist für die Bereitstellung
        des von Ihnen ausdrücklich gewünschten Dienstes unbedingt erforderlich und daher nach
        Art. 4 Abs. 3 lit. e des luxemburgischen Gesetzes vom 30. Mai 2005 ohne Einwilligung
        zulässig; beim Abmelden wird es entfernt. Wir verwenden keine Analyse-, Werbe- oder
        Tracking-Dienste und keine Dienste von Drittanbietern im Browser. Wählen Sie eine
        Sprache, speichern wir diese Wahl ebenfalls im lokalen Speicher Ihres Browsers, damit die
        Website beim nächsten Besuch in Ihrer Sprache erscheint; Cookies werden dafür nicht
        verwendet. Im Demo-Modus des Profi-Bereichs werden Kinderprofile, die Sie ausdrücklich
        speichern, nur im lokalen Speicher Ihres Browsers abgelegt. Darüber hinaus wird im
        Elternbereich nichts gespeichert.
      </p>

      <h2>10. Schriftarten</h2>
      <p>
        Alle Schriftarten sind Teil der Website und werden zusammen mit ihr ausgeliefert. Beim Aufruf der
        Website wird keine Verbindung zu Servern von Google oder anderen Schriftanbietern
        hergestellt.
      </p>

      <h2>11. Ihre Rechte</h2>
      <p>Sie haben nach der DSGVO das Recht auf:</p>
      <ul>
        <li>Auskunft über Ihre gespeicherten Daten (Art. 15),</li>
        <li>Berichtigung unrichtiger Daten (Art. 16),</li>
        <li>Löschung (Art. 17),</li>
        <li>Einschränkung der Verarbeitung (Art. 18),</li>
        <li>Datenübertragbarkeit (Art. 20),</li>
        <li>Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21),</li>
        <li>Widerruf erteilter Einwilligungen mit Wirkung für die Zukunft (Art. 7 Abs. 3).</li>
      </ul>
      <p>
        Im <strong>Datenschutz-Center</strong> des Profi-Bereichs können Sie jederzeit selbst
        alle Ihre Daten einschließlich der gespeicherten Kinderprofile als Datei exportieren
        (Art. 20), die Aufbewahrungsdauer festlegen und Ihr
        Konto mit allen Inhalten endgültig löschen (Art. 17). Für alle weiteren Anliegen
        schreiben Sie uns an <Placeholder>[E-MAIL]</Placeholder>. Wir antworten innerhalb eines
        Monats.
      </p>

      <h2>12. Beschwerderecht</h2>
      <p>
        Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren. In
        Luxemburg ist dies die:
      </p>
      <p>
        Commission nationale pour la protection des données (CNPD)
        <br />
        15, Boulevard du Jazz
        <br />
        L-4370 Belvaux
        <br />
        <a href="https://cnpd.public.lu" rel="noopener noreferrer" target="_blank">
          cnpd.public.lu
        </a>
      </p>

      <h2>13. Datensicherheit</h2>
      <p>
        Wir schützen Ihre Daten durch technische und organisatorische Maßnahmen, unter anderem:
        verschlüsselte Übertragung (HTTPS), Speicherung in der EU, strikte Zugriffsregeln in der
        Datenbank (jede Fachkraft sieht ausschließlich eigene Daten), Berechnung der Vorschläge
        im Browser ohne Übermittlung, automatische Entfernung von Kontaktdaten aus Notizen vor
        dem Speichern, Kürzel statt Namen und restriktive Sicherheitseinstellungen des Browsers.
      </p>

      <h2>14. Kinder</h2>
      <p>
        Motorika richtet sich an Erwachsene: Eltern und Fachkräfte. Kinder sollen die Website
        nicht selbst nutzen und kein Konto anlegen. Im Elternbereich werden keine Daten über
        Kinder erhoben. Im Profi-Bereich arbeiten Fachkräfte ausschließlich mit Kürzeln.
      </p>

      <h2>15. Änderungen</h2>
      <p>
        Wir passen diese Datenschutzerklärung an, wenn sich die Website, unsere Dienstleister
        oder die Rechtslage ändern. Es gilt die jeweils hier veröffentlichte Fassung. Über
        wesentliche Änderungen informieren wir registrierte Nutzer:innen. Siehe auch unser{" "}
        <Link href="/de/impressum/">Impressum</Link>.
      </p>
    </Prose>
  );
}
