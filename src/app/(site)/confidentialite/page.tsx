import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";
import { legalData } from "@/lib/site";

export const metadata: Metadata = { title: "Politique de confidentialité" };
export const revalidate = 60;

export default async function Page() {
  const { legal, contactEmail } = await legalData();
  return <Legal page={legal.privacy} email={contactEmail} />;
}
