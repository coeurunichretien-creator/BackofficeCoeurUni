import type { Metadata } from "next";
import Link from "next/link";
import { Legal } from "@/components/site/legal";
import { siteData } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions d'utilisation" };
export const revalidate = 300;

export default async function Page() {
  const { site } = await siteData();
  return (
    <Legal title="Conditions d'utilisation" updated="14 décembre 2026">
      <p>En créant un compte CoeurUni, vous acceptez les règles ci-dessous. Elles existent pour que chacun puisse chercher une relation sérieuse en confiance.</p>
      <h2>Qui peut s'inscrire</h2>
      <ul>
        <li>Vous avez 18 ans ou plus.</li>
        <li>Vous êtes célibataire, veuf ou divorcé, et vous cherchez une relation sérieuse.</li>
        <li>Vous créez un seul compte, à votre nom, avec des informations et des photos vraies.</li>
      </ul>
      <h2>Ce qui est interdit</h2>
      <ul>
        <li>Se faire passer pour quelqu'un d'autre ou publier les photos d'une autre personne.</li>
        <li>Demander de l'argent à un membre, sous quelque forme que ce soit.</li>
        <li>Harceler, insulter, menacer, ou tenir des propos haineux ou à caractère sexuel.</li>
        <li>Faire de la publicité, du démarchage ou du prosélytisme agressif.</li>
        <li>Publier un contenu dont vous ne détenez pas les droits.</li>
      </ul>
      <p>Un compte qui enfreint ces règles peut être suspendu ou fermé, sans remboursement de l'abonnement en cours.</p>
      <h2>Certification</h2>
      <p>La certification confirme que la personne correspond à la pièce d'identité fournie. Elle ne garantit pas ses intentions : restez prudent, et ne transmettez jamais d'argent à une personne rencontrée dans l'application.</p>
      <h2>Offres payantes</h2>
      <ul>
        <li><strong>Premium et Boost</strong> : le prix et la durée sont affichés avant le paiement. L'accès est ouvert dès la confirmation du paiement et se termine à la date indiquée.</li>
        <li><strong>CoeurUni Pro</strong>, pour les organisateurs : il permet de proposer des événements sans limite et de suivre les ventes.</li>
        <li><strong>Billets d'événements</strong> : des frais de service s'ajoutent au prix du billet et sont affichés avant le paiement. Si un événement est annulé, les billets payés sont remboursés.</li>
      </ul>
      <h2>Événements</h2>
      <p>Les événements proposés par des membres sont relus par notre équipe avant leur publication. L'organisateur reste seul responsable du déroulement de son événement.</p>
      <h2>Vos contenus</h2>
      <p>Vos publications vous appartiennent. Vous nous autorisez à les afficher dans l'application pour les autres membres. Nous pouvons retirer un contenu signalé qui enfreint ces conditions.</p>
      <h2>Fin du compte</h2>
      <p>Vous pouvez <Link href="/suppression-compte">supprimer votre compte</Link> à tout moment. Vos données sont traitées selon notre <Link href="/confidentialite">politique de confidentialité</Link>.</p>
      <h2>Nous contacter</h2>
      <p>Une question sur ces conditions : <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.</p>
    </Legal>
  );
}
