import Link from "next/link";
import { Placeholder, Prose } from "@/components/ui/prose";

// Impressum – Vorlage für Luxemburg. Alle Platzhalter vor dem Livegang ersetzen.
// Hinweis: Diese Vorlage ist keine Rechtsberatung.

export default function ImpressumDe() {
  return (
    <Prose>
      <h2>Angaben zum Anbieter</h2>
      <p>
        <Placeholder>[NAME]</Placeholder>
        <br />
        <Placeholder>[RECHTSFORM]</Placeholder>
        <br />
        <Placeholder>[ADRESSE]</Placeholder>
        <br />
        L-<Placeholder>[PLZ ORT]</Placeholder>, Luxemburg
      </p>

      <h2>Kontakt</h2>
      <p>
        E-Mail: <Placeholder>[E-MAIL]</Placeholder>
        <br />
        Telefon: <Placeholder>[TELEFON]</Placeholder>
      </p>

      <h2>Register- und Steuerangaben</h2>
      <ul>
        <li>
          Eintragung im Handels- und Firmenregister (Registre de Commerce et des Sociétés, RCS
          Luxembourg): <Placeholder>[RCS-NUMMER]</Placeholder>
        </li>
        <li>
          Mehrwertsteuer-Identifikationsnummer (TVA): <Placeholder>[MWST-NUMMER/TVA]</Placeholder>
        </li>
        <li>
          Niederlassungsgenehmigung (autorisation d’établissement), sofern erforderlich:{" "}
          <Placeholder>[GENEHMIGUNG]</Placeholder>, ausgestellt vom Ministerium für Mittelstand
          (Ministère de l’Économie – Direction générale des classes moyennes)
        </li>
      </ul>

      <h2>Verantwortlich für den Inhalt</h2>
      <p>
        <Placeholder>[NAME]</Placeholder>, Anschrift wie oben.
      </p>

      <h2>Hinweis zu den Inhalten</h2>
      <p>
        Motorika stellt Bewegungs-, Spiel- und Förderideen sowie Werkzeuge für Fachkräfte zur
        Verfügung, darunter den regelbasierten Motorika-Assistenten. Die Inhalte dienen der allgemeinen Information und der
        Unterstützung bei der Vorbereitung. Sie stellen <strong>keine medizinische,
        therapeutische oder diagnostische Beratung</strong> dar und ersetzen keine Abklärung oder
        Behandlung durch Ärztinnen, Ärzte oder qualifizierte Fachpersonen.
      </p>
      <p>
        Die Vorschläge des Motorika-Assistenten werden automatisch aus einer fachlich
        zusammengestellten Übungsbibliothek abgeleitet und können nicht jede Situation
        berücksichtigen. Fachkräfte prüfen jedes Ergebnis
        eigenverantwortlich und passen es an das jeweilige Kind an. Bei Bewegungsübungen ist
        stets auf eine sichere Umgebung und angemessene Aufsicht zu achten.
      </p>

      <h2>Haftung für Inhalte</h2>
      <p>
        Wir erstellen die Inhalte dieser Website mit größter Sorgfalt. Für die Richtigkeit,
        Vollständigkeit und Aktualität der Inhalte können wir jedoch keine Gewähr übernehmen.
        Die Haftung für Schäden, die aus der Nutzung der Inhalte entstehen, ist – soweit
        gesetzlich zulässig – auf Vorsatz und grobe Fahrlässigkeit beschränkt.
      </p>

      <h2>Haftung für Links</h2>
      <p>
        Unsere Website kann Links zu externen Websites Dritter enthalten, auf deren Inhalte wir
        keinen Einfluss haben. Für diese fremden Inhalte ist stets der jeweilige Anbieter
        verantwortlich. Bei Bekanntwerden von Rechtsverletzungen entfernen wir derartige Links
        umgehend.
      </p>

      <h2>Urheberrecht</h2>
      <p>
        Die durch den Anbieter erstellten Inhalte und Werke auf dieser Website unterliegen dem
        luxemburgischen Urheberrecht. Ausgedruckte Arbeitsblätter und Materialien dürfen von
        registrierten Fachkräften für die eigene Arbeit mit Kindern, in Schule und Therapie
        sowie zur Weitergabe an Eltern genutzt werden. Eine gewerbliche Weiterverbreitung
        bedarf der vorherigen Zustimmung.
      </p>

      <h2>Streitbeilegung</h2>
      <p>
        Wir sind nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen. <Placeholder>[ANPASSEN, FALLS ZUTREFFEND]</Placeholder>
      </p>

      <h2>Datenschutz</h2>
      <p>
        Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer{" "}
        <Link href="/de/datenschutz/">Datenschutzerklärung</Link>.
      </p>
    </Prose>
  );
}
