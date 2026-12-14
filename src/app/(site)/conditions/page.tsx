import type { Metadata } from "next";
import { Legal } from "@/components/site/legal";
import { legalData } from "@/lib/site";

export const metadata: Metadata = { title: "Conditions d'utilisation" };
export const revalidate = 60;

export default async function Page() {
  const { legal, contactEmail } = await legalData();
  return <Legal page={legal.conditions} email={contactEmail} />;
}
