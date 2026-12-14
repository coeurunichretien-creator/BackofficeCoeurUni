import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/site/legal";
import { siteData } from "@/lib/site";

export const metadata: Metadata = { title: "Confidentialité" };
export const revalidate = 300;

export default async function Page() {
  const { site } = await siteData();
  const mail = <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>;
  return (
    <Legal title="Politique de confidentialité" updated="14 décembre 2026">
      <p>CoeurUni est une application de rencontre, de communauté et de vie spirituelle destinée aux chrétiens majeurs. Cette page explique quelles données nous recueillons, pourquoi, et ce que vous pouvez faire.</p>
      <h2>Les données que nous recueillons</h2>
      <ul>
        <li><strong>Votre compte</strong> : adresse e-mail, mot de passe (conservé sous forme chiffrée, illisible pour nous), ou identifiant Google ou Apple si vous choisissez cette connexion.</li>
        <li><strong>Votre profil</strong> : prénom, date de naissance, genre, pays, ville, confession, pratique religieuse, projet de vie, photos, présentation. Votre confession est une donnée sensible : vous la renseignez vous-même, et elle n'est montrée qu'aux autres membres.</li>
        <li><strong>La certification</strong>, si vous la demandez : une photo de votre pièce d'identité et un selfie. Ces documents ne sont jamais publics, ne sont vus que par l'équipe de vérification et sont supprimés une fois la demande traitée.</li>
        <li><strong>Votre activité</strong> : likes, matchs, messages, publications, intentions de prière, inscriptions aux événements, signalements.</li>
        <li><strong>Vos paiements</strong> : montant, moyen de paiement et référence. Nous ne conservons ni numéro de carte ni code Mobile Money ; le paiement est traité par notre prestataire.</li>
        <li><strong>Données techniques</strong> : adresse IP, modèle d'appareil, jeton de notification, utilisés pour la sécurité et l'envoi des notifications.</li>
      </ul>
      <h2>Pourquoi nous les utilisons</h2>
      <ul>
        <li>Faire fonctionner l'application : vous proposer des profils, ouvrir les conversations, afficher les contenus.</li>
        <li>Protéger les membres : repérer les faux profils, traiter les signalements, empêcher les abus.</li>
        <li>Vous écrire : codes de vérification, reçus, billets, rappels d'événements, annonces importantes.</li>
      </ul>
      <p>Nous ne vendons pas vos données et n'affichons aucune publicité ciblée.</p>
      <h2>Qui peut les voir</h2>
      <p>Les autres membres voient votre profil public. Vos messages ne sont lus que par vous et votre correspondant ; un modérateur ne peut les consulter qu'à la suite d'un signalement, et cette consultation est enregistrée. Nos prestataires techniques (hébergement, stockage des images, envoi des e-mails, notifications, paiement) traitent les données strictement nécessaires à leur service.</p>
      <h2>Combien de temps</h2>
      <p>Vos données sont conservées tant que votre compte existe. À la suppression du compte, votre profil, vos photos, vos messages et vos publications sont effacés. Les justificatifs de paiement sont conservés pendant la durée imposée par la loi.</p>
      <h2>Vos droits</h2>
      <p>Vous pouvez consulter et corriger votre profil dans l'application, et <Link href="/suppression-compte">supprimer votre compte</Link> à tout moment. Pour toute autre demande (copie de vos données, opposition, question), écrivez à {mail}. Nous répondons sous 30 jours.</p>
      <h2>Âge minimum</h2>
      <p>CoeurUni est réservé aux personnes de 18 ans et plus. Un compte ouvert par une personne mineure est fermé dès que nous en avons connaissance.</p>
      <h2>Nous contacter</h2>
      <p>Pour toute question sur cette politique : {mail}.</p>
    </Legal>
  );
}
