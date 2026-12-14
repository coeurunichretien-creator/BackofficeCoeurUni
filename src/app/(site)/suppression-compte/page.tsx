import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";
import { siteData } from "@/lib/site";

export const metadata: Metadata = { title: "Supprimer mon compte" };
export const revalidate = 300;

export default async function Page() {
  const { site } = await siteData();
  return (
    <Legal title="Supprimer mon compte CoeurUni" updated="14 décembre 2026">
      <p>Vous pouvez supprimer votre compte et vos données à tout moment, sans avoir à vous justifier.</p>
      <h2>Depuis l'application</h2>
      <ol>
        <li>Ouvrez l'onglet « Profil ».</li>
        <li>Touchez « Paramètres », puis « Supprimer mon compte ».</li>
        <li>Confirmez avec votre mot de passe.</li>
      </ol>
      <p>La suppression est immédiate et un e-mail vous la confirme.</p>
      <h2>Si vous n'avez plus accès à l'application</h2>
      <p>Écrivez à <a href={`mailto:${site.contactEmail}?subject=Suppression%20de%20mon%20compte`}>{site.contactEmail}</a> depuis l'adresse e-mail de votre compte. Nous supprimons le compte sous 30 jours et vous le confirmons par e-mail.</p>
      <h2>Ce qui est supprimé</h2>
      <ul>
        <li>Votre profil, vos photos et vos préférences.</li>
        <li>Vos likes, vos matchs et vos conversations.</li>
        <li>Vos publications, commentaires, stories et intentions de prière.</li>
        <li>Vos documents de certification, s'il en reste.</li>
      </ul>
      <h2>Ce qui est conservé</h2>
      <p>Les justificatifs de paiement (montant, date, référence) sont conservés pendant la durée imposée par la loi, sans lien avec votre profil. Un abonnement en cours n'est pas remboursé.</p>
    </Legal>
  );
}
