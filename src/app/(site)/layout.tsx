import { Anton } from "next/font/google";
import Link from "next/link";
import { Wordmark } from "@/components/ui";
import { safeUrl, siteData } from "@/lib/site";
import "./site.css";

const poster = Anton({ variable: "--font-poster", subsets: ["latin"], weight: "400" });

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { site, landing } = await siteData();
  const socials = ([["Instagram", site.instagram], ["Facebook", site.facebook], ["TikTok", site.tiktok], ["WhatsApp", site.whatsapp]] as const).filter(([, u]) => safeUrl(u));
  return (
    <div className={`site ${poster.variable} min-h-dvh overflow-x-clip text-[17px] leading-[1.6]`}>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-ink">Aller au contenu</a>
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="CoeurUni, accueil" className="shrink-0"><Wordmark size={23} className="text-ink [&_svg]:text-brand-500" /></Link>
          <nav aria-label="Navigation principale" className="flex items-center gap-1 text-[15.5px] font-medium">
            <Link href="/#rencontre" className="hidden rounded-lg px-3 py-2 text-muted transition-colors hover:text-ink sm:block">Rencontre</Link>
            <Link href="/#communaute" className="hidden rounded-lg px-3 py-2 text-muted transition-colors hover:text-ink sm:block">Communauté</Link>
            <Link href="/#foi" className="hidden rounded-lg px-3 py-2 text-muted transition-colors hover:text-ink sm:block">Foi</Link>
            <Link href="/#confiance" className="hidden rounded-lg px-3 py-2 text-muted transition-colors hover:text-ink md:block">Confiance</Link>
            <Link href="/#telecharger" className="ml-2 inline-flex h-10 shrink-0 items-center rounded-full bg-brand-600 px-3.5 text-[14.5px] font-semibold whitespace-nowrap text-white transition-colors hover:bg-brand-700 sm:px-4 sm:text-[15.5px]"><span className="sm:hidden">Télécharger</span><span className="hidden sm:inline">Obtenir l'application</span></Link>
          </nav>
        </div>
      </header>
      <main id="contenu">{children}</main>
      <footer className="bg-brand-950 text-white">
        <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Wordmark size={21} className="text-white [&_svg]:text-[#ffd98a]" />
            <p className="mt-3 max-w-[34ch] text-[15.5px] text-white/60">{landing.footer}</p>
          </div>
          <div className="text-[15.5px]">
            <h2 className="font-display text-[16px] font-semibold">Informations</h2>
            <ul className="mt-3 space-y-2 text-white/60">
              <li><Link href="/conditions" className="hover:text-white">Conditions d'utilisation</Link></li>
              <li><Link href="/confidentialite" className="hover:text-white">Confidentialité</Link></li>
              <li><Link href="/suppression-compte" className="hover:text-white">Supprimer mon compte</Link></li>
            </ul>
          </div>
          <div className="text-[15.5px]">
            <h2 className="font-display text-[16px] font-semibold">Nous écrire</h2>
            <ul className="mt-3 space-y-2 text-white/60">
              <li><a href={`mailto:${site.contactEmail}`} className="hover:text-white">{site.contactEmail}</a></li>
              {socials.map(([name, url]) => <li key={name}><a href={url} rel="noopener noreferrer" target="_blank" className="hover:text-white">{name}</a></li>)}
            </ul>
          </div>
        </div>
        <p className="mx-auto max-w-[1240px] px-5 pb-10 text-[14px] text-white/40 sm:px-8">© {new Date().getFullYear()} CoeurUni. Tous droits réservés.</p>
      </footer>
    </div>
  );
}
