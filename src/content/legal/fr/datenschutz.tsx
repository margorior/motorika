import Link from "next/link";
import { Placeholder, Prose } from "@/components/ui/prose";

// Politique de confidentialité – modèle pour le Luxembourg (RGPD, CNPD).
// Remplacer tous les champs entre crochets avant la mise en ligne et indiquer le
// fournisseur d’IA réellement utilisé (Anthropic ou AWS Bedrock).
// Ce modèle ne constitue pas un avis juridique.

export default function DatenschutzFr() {
  return (
    <Prose>
      <p>
        La protection des données personnelles – en particulier celles des enfants – est pour
        nous une priorité absolue. Motorika est conçu pour traiter le moins de données possible.
        Conformément aux articles 13 et 14 du règlement général sur la protection des données
        (RGPD), nous vous informons ci-après des données que nous traitons, des finalités de ces
        traitements et des droits dont vous disposez.
      </p>

      <h2>1. Responsable du traitement</h2>
      <p>
        <Placeholder>[NOM]</Placeholder>
        <br />
        <Placeholder>[ADRESSE]</Placeholder>
        <br />
        Luxembourg
        <br />
        E-mail : <Placeholder>[E-MAIL]</Placeholder>
        <br />
        RCS Luxembourg : <Placeholder>[NUMÉRO RCS]</Placeholder>
      </p>
      <p>
        Délégué(e) à la protection des données (le cas échéant) :{" "}
        <Placeholder>[NOM, E-MAIL]</Placeholder>
      </p>

      <h2>2. Vue d’ensemble : deux espaces, deux rôles</h2>
      <ul>
        <li>
          <strong>Espace parents :</strong> accessible librement, sans inscription. Nous n’y
          collectons aucune donnée personnelle vous concernant ou concernant votre enfant et
          n’utilisons aucun cookie. Le site est un site statique : il n’enregistre lui-même
          aucune donnée sur un serveur qui lui serait propre.
        </li>
        <li>
          <strong>Espace professionnel – votre compte :</strong> pour les données de compte des
          professionnel(le)s inscrit(e)s, nous agissons en qualité de responsable du traitement
          au sens du RGPD.
        </li>
        <li>
          <strong>Espace professionnel – contenus relatifs aux patients :</strong> lorsqu’un(e)
          professionnel(le) saisit des informations concernant un enfant (par exemple l’âge, les
          objectifs thérapeutiques ou des observations), c’est ce(tte) professionnel(le) ou sa
          structure qui est responsable du traitement. Nous traitons ces informations
          exclusivement pour son compte, en qualité de sous-traitant au sens de l’article 28 du
          RGPD, sur la base d’un contrat de sous-traitance. Les parents sont invités à adresser
          leurs questions relatives à ces données au/à la professionnel(le) concerné(e).
        </li>
      </ul>

      <h2>3. Consultation du site (hébergement via GitHub Pages)</h2>
      <p>
        Le site est diffusé sous forme de site statique via <strong>GitHub Pages</strong>, un
        service de GitHub Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107,
        États-Unis. Lors de la consultation, GitHub traite les données de connexion
        techniquement nécessaires (notamment votre adresse IP, la date et l’heure, la page
        consultée et le type de navigateur) afin de diffuser le site et de le protéger contre
        les attaques. La base juridique est notre intérêt légitime à une mise à disposition sûre
        et fiable (article 6, paragraphe 1, point f) du RGPD). Des données peuvent à cette
        occasion être transférées vers les États-Unis ; selon ses propres indications, GitHub
        fonde ces transferts sur le cadre de protection des données UE–États-Unis (EU-US Data
        Privacy Framework) ou sur des clauses contractuelles types (article 46, paragraphe 2,
        point c) du RGPD). Pour plus de détails :{" "}
        <a href="https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener noreferrer" target="_blank">
          GitHub General Privacy Statement
        </a>
        . Le site statique lui-même n’enregistre aucune donnée ; nous n’utilisons aucun service
        d’analyse ou de mesure d’audience.
      </p>

      <h2>4. Inscription et connexion à l’espace professionnel</h2>
      <p>Pour la gestion d’un compte, nous traitons :</p>
      <ul>
        <li>l’adresse e-mail et le mot de passe (enregistré uniquement sous forme de hachage chiffré),</li>
        <li>
          à titre facultatif, un nom d’affichage ainsi que votre profession (psychomotricité,
          ergothérapie, autre),
        </li>
        <li>la langue, la formule d’abonnement et la durée de conservation choisie,</li>
        <li>
          la date, l’heure et la version de vos confirmations lors de l’inscription (prise de
          connaissance de la présente politique de confidentialité ; engagement à ne saisir ni
          noms ni données permettant d’identifier un enfant).
        </li>
      </ul>
      <p>
        La finalité est la mise à disposition du compte et des outils professionnels. La base
        juridique est l’exécution du contrat d’utilisation (article 6, paragraphe 1, point b) du
        RGPD) ; l’enregistrement des confirmations sert au respect de nos obligations de preuve
        (article 6, paragraphe 1, points c) et f) du RGPD). Nous utilisons votre adresse e-mail
        pour l’envoi des liens de confirmation et de connexion.
      </p>

      <h2>5. Saisies, résultats et traitement par l’IA</h2>
      <p>
        Lorsque vous utilisez un outil (par exemple le planificateur de séances, le générateur
        de fiches d’exercices ou la rédaction de comptes rendus), vos saisies sont transmises à
        un modèle d’IA qui élabore une proposition. Les principes suivants s’appliquent :
      </p>
      <ul>
        <li>
          <strong>Initiales plutôt que noms :</strong> veuillez ne saisir ni noms, ni dates de
          naissance, ni adresses, ni noms d’école, ni aucune autre information permettant
          d’identifier une personne. Pour les comptes rendus, seules des initiales sont
          prévues.
        </li>
        <li>
          <strong>Filtre automatique :</strong> avant chaque requête adressée à l’IA, notre
          fonction serveur située à Francfort supprime automatiquement les adresses e-mail,
          numéros de téléphone, dates, numéros de matricule luxembourgeois, IBAN et mentions
          typiques de noms qu’elle détecte, et vous en informe.
        </li>
        <li>
          <strong>Aucun entraînement :</strong> vos saisies et résultats ne sont pas utilisés pour
          entraîner des modèles d’IA.
        </li>
        <li>
          <strong>Aucune journalisation :</strong> nous n’enregistrons pas vos saisies dans des
          journaux. Les résultats sont uniquement enregistrés dans votre historique, que vous
          êtes seul(e) à pouvoir consulter.
        </li>
        <li>
          <strong>Compteur d’utilisation :</strong> afin de limiter les abus et les coûts, nous
          comptabilisons le nombre de vos requêtes à l’IA par jour (uniquement la date, l’heure
          et l’outil utilisé, sans aucun contenu).
        </li>
      </ul>
      <p>
        Pour vos propres données, la base juridique est l’article 6, paragraphe 1, point b) du
        RGPD. Dans la mesure où vous traitez des informations relatives à vos patients
        susceptibles de constituer des données de santé (article 9 du RGPD), nous agissons en
        qualité de sous-traitant au sens de l’article 28 du RGPD ; la base juridique relève du/de
        la professionnel(le) responsable du traitement (en règle générale l’article 9,
        paragraphe 2, point h), en liaison avec le paragraphe 3 du RGPD : traitement par des
        personnes soumises au secret professionnel).
      </p>
      <p>
        Les requêtes adressées à l’IA transitent par une fonction serveur de Supabase (Edge
        Function) située dans la région de Francfort (eu-central-1) ; c’est uniquement là que
        sont conservées les clés d’accès au modèle d’IA. Dans la présente installation, le
        modèle d’IA (Claude) est utilisé via :{" "}
        <Placeholder>[AWS BEDROCK, RÉGION EU-CENTRAL-1 (FRANCFORT) – OU – API ANTHROPIC]</Placeholder>
        . Les résultats générés par l’IA peuvent comporter des erreurs et doivent faire l’objet
        d’une vérification professionnelle ; ils ne constituent pas un diagnostic.
      </p>

      <h2>6. Destinataires et sous-traitants</h2>
      <p>
        Nous faisons appel à des prestataires soigneusement sélectionnés, avec lesquels des
        contrats de sous-traitance conformes à l’article 28 du RGPD ont été conclus :
      </p>
      <ul>
        <li>
          <strong>Supabase</strong> (Supabase Inc., États-Unis) – base de données, connexion et
          fonction serveur pour les requêtes à l’IA. Lieu de stockage et de traitement : centre de
          données situé dans l’UE (Francfort-sur-le-Main, région eu-central-1).
        </li>
        <li>
          <strong>Traitement par l’IA</strong> – selon la configuration, l’une des variantes
          suivantes :
          <ul>
            <li>
              Amazon Web Services EMEA SARL, 38 Avenue John F. Kennedy, L-1855 Luxembourg –
              Amazon Bedrock dans la région eu-central-1 (Francfort), ou
            </li>
            <li>Anthropic PBC, San Francisco, États-Unis – API Claude.</li>
          </ul>
        </li>
        <li>
          <strong>Hébergement du site statique :</strong> GitHub Inc., États-Unis (GitHub
          Pages), voir la section 3.
        </li>
        <li>
          <strong>Envoi d’e-mails</strong> pour les liens de confirmation et de connexion :{" "}
          <Placeholder>[SERVICE D’E-MAIL]</Placeholder>.
        </li>
      </ul>
      <p>
        Aucune transmission à d’autres tiers, aucune utilisation à des fins publicitaires et
        aucune vente de données n’ont lieu.
      </p>

      <h2>7. Transferts vers des pays tiers</h2>
      <p>
        Nous conservons vos données dans l’UE. Certains prestataires ont leur siège aux
        États-Unis (par exemple GitHub Inc. pour la diffusion du site, Supabase Inc., Anthropic
        PBC). Dans la mesure où un transfert ou un accès depuis un pays tiers est possible à
        cette occasion, nous le fondons sur une décision d’adéquation de la Commission
        européenne (EU-US Data Privacy Framework, pour autant que le prestataire soit certifié)
        ou sur des clauses contractuelles types conformément à l’article 46, paragraphe 2,
        point c) du RGPD. En cas d’utilisation d’Amazon Bedrock dans la région de Francfort, le
        traitement par l’IA a lieu dans l’UE. Une copie des garanties appropriées peut vous être
        fournie sur demande.
      </p>

      <h2>8. Durée de conservation</h2>
      <ul>
        <li>
          <strong>Résultats enregistrés :</strong> supprimés automatiquement après 30, 90 ou 365
          jours, selon votre réglage dans le centre de protection des données (par défaut :
          365 jours).
        </li>
        <li>
          <strong>Modèles :</strong> conservés jusqu’à ce que vous les supprimiez ou supprimiez
          votre compte.
        </li>
        <li>
          <strong>Compte, profil et confirmations :</strong> jusqu’à la suppression de votre
          compte.
        </li>
        <li>
          <strong>Compteur des requêtes à l’IA :</strong> 30 jours.
        </li>
        <li>
          Les obligations légales de conservation (par exemple pour les factures après
          l’introduction de l’abonnement) demeurent applicables.
        </li>
      </ul>

      <h2>9. Cookies et stockage local</h2>
      <p>
        Nous n’utilisons <strong>aucun cookie</strong>. Lorsque vous vous connectez à l’espace
        professionnel, le service de connexion (Supabase Auth) enregistre votre jeton de session
        dans le stockage local de votre navigateur (localStorage) afin que vous restiez
        connecté(e). Ce stockage est strictement nécessaire à la fourniture du service que vous
        avez expressément demandé et est donc autorisé sans consentement en vertu de
        l’article 4, paragraphe 3, point e) de la loi luxembourgeoise du 30 mai 2005 ; il est
        supprimé lors de la déconnexion. Si vous choisissez une langue, ce choix est enregistré
        dans le stockage local de votre navigateur afin d’afficher le site dans votre langue lors
        de votre prochaine visite ; aucun cookie n’est utilisé. Nous n’utilisons aucun service
        d’analyse, de publicité ou de suivi, ni aucun service de tiers dans le navigateur. Dans
        l’espace parents, aucune autre donnée n’est enregistrée.
      </p>

      <h2>10. Polices de caractères</h2>
      <p>
        Toutes les polices de caractères font partie du site et sont diffusées avec lui. Lors de
        la consultation du site, aucune connexion n’est établie avec les serveurs de Google ou
        d’autres fournisseurs de polices.
      </p>

      <h2>11. Vos droits</h2>
      <p>Conformément au RGPD, vous disposez :</p>
      <ul>
        <li>du droit d’accès aux données vous concernant (art. 15),</li>
        <li>du droit de rectification des données inexactes (art. 16),</li>
        <li>du droit à l’effacement (art. 17),</li>
        <li>du droit à la limitation du traitement (art. 18),</li>
        <li>du droit à la portabilité des données (art. 20),</li>
        <li>du droit d’opposition aux traitements fondés sur l’intérêt légitime (art. 21),</li>
        <li>
          du droit de retirer à tout moment un consentement donné, avec effet pour l’avenir
          (art. 7, paragraphe 3).
        </li>
      </ul>
      <p>
        Dans le <strong>centre de protection des données</strong> de l’espace professionnel,
        vous pouvez à tout moment exporter vous-même l’ensemble de vos données sous forme de
        fichier (art. 20), définir la durée de conservation et supprimer définitivement votre
        compte avec l’ensemble de ses contenus (art. 17). Pour toute autre demande, écrivez-nous
        à <Placeholder>[E-MAIL]</Placeholder>. Nous vous répondrons dans un délai d’un mois.
      </p>

      <h2>12. Droit d’introduire une réclamation</h2>
      <p>
        Vous avez le droit d’introduire une réclamation auprès d’une autorité de contrôle en
        matière de protection des données. Au Luxembourg, il s’agit de la :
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

      <h2>13. Sécurité des données</h2>
      <p>
        Nous protégeons vos données par des mesures techniques et organisationnelles, notamment :
        transmission chiffrée (HTTPS), stockage dans l’UE, règles d’accès strictes dans la base
        de données (chaque professionnel(le) ne voit que ses propres données), suppression
        automatique des coordonnées avant les requêtes à l’IA, absence de journalisation des
        saisies, limitation du nombre de requêtes par jour et paramètres de sécurité restrictifs
        dans le navigateur.
      </p>

      <h2>14. Enfants</h2>
      <p>
        Motorika s’adresse aux adultes : parents et professionnel(le)s. Les enfants ne doivent
        pas utiliser le site eux-mêmes ni créer de compte. Aucune donnée concernant des enfants
        n’est collectée dans l’espace parents. Dans l’espace professionnel, les
        professionnel(le)s travaillent exclusivement avec des initiales.
      </p>

      <h2>15. Modifications</h2>
      <p>
        Nous adaptons la présente politique de confidentialité lorsque le site, nos prestataires
        ou le cadre juridique évoluent. La version publiée sur cette page fait foi. Nous
        informons les utilisateurs inscrits de toute modification substantielle. Voir également
        nos <Link href="/fr/impressum/">Mentions légales</Link>.
      </p>
    </Prose>
  );
}
