import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";
import { legalData } from "@/lib/site";

export const metadata: Metadata = { title: "Supprimer mon compte" };
export const revalidate = 60;

export default async function Page() {
  const { legal, contactEmail } = await legalData();
  return <Legal page={legal.deletion} email={contactEmail} />;
}
