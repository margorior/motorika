import Link from "next/link";
import { Placeholder, Prose } from "@/components/ui/prose";

// Mentions légales – modèle pour le Luxembourg. Remplacer tous les champs entre
// crochets avant la mise en ligne.
// Remarque : ce modèle ne constitue pas un avis juridique.

export default function ImpressumFr() {
  return (
    <Prose>
      <h2>Éditeur du site</h2>
      <p>
        <Placeholder>[NOM]</Placeholder>
        <br />
        <Placeholder>[FORME JURIDIQUE]</Placeholder>
        <br />
        <Placeholder>[ADRESSE]</Placeholder>
        <br />
        L-<Placeholder>[CODE POSTAL LOCALITÉ]</Placeholder>, Luxembourg
      </p>

      <h2>Contact</h2>
      <p>
        E-mail : <Placeholder>[E-MAIL]</Placeholder>
        <br />
        Téléphone : <Placeholder>[TÉLÉPHONE]</Placeholder>
      </p>

      <h2>Immatriculation et informations fiscales</h2>
      <ul>
        <li>
          Immatriculation au Registre de Commerce et des Sociétés (RCS Luxembourg) :{" "}
          <Placeholder>[NUMÉRO RCS]</Placeholder>
        </li>
        <li>
          Numéro d’identification à la taxe sur la valeur ajoutée (TVA) :{" "}
          <Placeholder>[NUMÉRO DE TVA]</Placeholder>
        </li>
        <li>
          Autorisation d’établissement, si requise :{" "}
          <Placeholder>[AUTORISATION]</Placeholder>, délivrée par le ministère des Classes
          moyennes (Ministère de l’Économie – Direction générale des classes moyennes)
        </li>
      </ul>

      <h2>Responsable du contenu</h2>
      <p>
        <Placeholder>[NOM]</Placeholder>, adresse identique à celle indiquée ci-dessus.
      </p>

      <h2>Avertissement concernant les contenus</h2>
      <p>
        Motorika met à disposition des idées de mouvements, de jeux et d’activités de
        stimulation ainsi que des outils destinés aux professionnel(le)s, dont l’assistant
        Motorika, qui fonctionne à base de règles. Les contenus ont une vocation d’information générale et d’aide à la
        préparation. Ils ne constituent <strong>pas un conseil médical, thérapeutique ou
        diagnostique</strong> et ne remplacent pas un bilan ou une prise en charge par un
        médecin ou par des professionnel(le)s qualifié(e)s.
      </p>
      <p>
        Les propositions de l’assistant Motorika sont déduites automatiquement d’une
        bibliothèque d’exercices sélectionnés par des professionnel(le)s et ne peuvent pas tenir
        compte de toutes les situations. Les professionnel(le)s vérifient chaque résultat sous leur propre responsabilité et
        l’adaptent à chaque enfant. Lors des exercices moteurs, il convient de toujours veiller à
        un environnement sûr et à une surveillance appropriée.
      </p>

      <h2>Responsabilité quant aux contenus</h2>
      <p>
        Nous élaborons les contenus de ce site avec le plus grand soin. Nous ne pouvons
        toutefois garantir l’exactitude, l’exhaustivité ni l’actualité des contenus. Dans la
        mesure permise par la loi, la responsabilité pour les dommages résultant de
        l’utilisation des contenus est limitée aux cas de faute intentionnelle et de faute
        lourde.
      </p>

      <h2>Responsabilité quant aux liens</h2>
      <p>
        Notre site peut contenir des liens vers des sites externes de tiers, sur le contenu
        desquels nous n’avons aucune influence. Le fournisseur respectif est toujours
        responsable de ces contenus externes. Dès que nous avons connaissance d’une violation de
        la loi, nous supprimons immédiatement les liens concernés.
      </p>

      <h2>Droit d’auteur</h2>
      <p>
        Les contenus et œuvres créés par l’éditeur sur ce site sont soumis au droit d’auteur
        luxembourgeois. Les fiches d’exercices et le matériel imprimés peuvent être utilisés par
        les professionnel(le)s inscrit(e)s pour leur propre travail avec les enfants, à l’école
        et en thérapie, ainsi que pour être remis aux parents. Toute rediffusion à des fins
        commerciales requiert notre accord préalable.
      </p>

      <h2>Règlement des litiges</h2>
      <p>
        Nous ne sommes ni tenus ni disposés à participer à une procédure de règlement des
        litiges devant une instance de médiation de la consommation.{" "}
        <Placeholder>[À ADAPTER LE CAS ÉCHÉANT]</Placeholder>
      </p>

      <h2>Protection des données</h2>
      <p>
        Vous trouverez les informations relatives au traitement des données personnelles dans
        notre <Link href="/fr/datenschutz/">politique de confidentialité</Link>.
      </p>
    </Prose>
  );
}
