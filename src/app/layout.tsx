import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const display = Bricolage_Grotesque({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "600"] });
const verse = Instrument_Serif({ variable: "--font-verse", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

// Adresse publique du site, utilisée pour les liens absolus des aperçus (WhatsApp, Facebook…).
// Une ancienne adresse *.vercel.app redirige : WhatsApp n'afficherait pas l'image, on garde alors le vrai domaine.
const SITE = process.env.NEXT_PUBLIC_SITE_URL && !/\.vercel\.app/.test(process.env.NEXT_PUBLIC_SITE_URL) ? process.env.NEXT_PUBLIC_SITE_URL : "https://www.coeur-uni.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "CoeurUni : rencontres, prière et communauté chrétienne", template: "%s | CoeurUni" },
  description: "Des rencontres sérieuses en vue du mariage, une communauté qui prie et s'entraide, des événements chrétiens et de quoi nourrir sa foi chaque jour.",
  // Aperçu du lien sur WhatsApp, Facebook, etc. L'image vient de opengraph-image.jpg (et twitter-image.jpg), dans ce dossier.
  openGraph: {
    type: "website", locale: "fr_FR", siteName: "CoeurUni", url: "/",
    title: "CoeurUni : rencontres, prière et communauté chrétienne",
    description: "Se rencontrer, prier, grandir ensemble dans la foi : rencontres sérieuses, prière, témoignages, événements et une pensée chaque jour. Bientôt sur Android et iPhone.",
  },
  twitter: { card: "summary_large_image", title: "CoeurUni : rencontres, prière et communauté chrétienne", description: "Se rencontrer, prier, grandir ensemble dans la foi : rencontres sérieuses, prière, témoignages, événements et une pensée chaque jour." },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#8055c7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${body.variable} ${verse.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
