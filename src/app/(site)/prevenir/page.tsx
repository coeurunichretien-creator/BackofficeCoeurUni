import type { Metadata } from "next";
import Image from "next/image";
import { WaitlistForm } from "@/components/site/waitlist-form";
import { AppleIcon, GooglePlayIcon } from "@/components/site/store-icons";
import { siteData } from "@/lib/site";

export const metadata: Metadata = {
  title: "Me prévenir du lancement",
  description: "Inscrivez-vous pour recevoir un e-mail le jour où l'application CoeurUni sort sur Android et iPhone.",
};
export const revalidate = 60;

/** Page autonome de la liste d'attente : on peut la partager directement, et elle s'affiche sans dépendre du reste de l'accueil. */
export default async function Prevenir() {
  const { stores, waitlist } = await siteData();
  const android = stores.androidAvailable && stores.androidUrl, ios = stores.iosAvailable && stores.iosUrl;
  const platform = android && ios ? "out" : android ? "ios" : ios ? "android" : null;

  return (
    <section className="relative bg-mist pt-[76px]">
      <div className="mx-auto grid max-w-[1080px] gap-10 px-5 pt-8 pb-20 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-14 lg:pt-14">
        <div className="lg:sticky lg:top-24">
          <h1 className="font-display text-[clamp(2rem,8vw,3rem)] leading-[1.05] font-semibold text-ink">L'application arrive bientôt</h1>
          <p className="mt-4 max-w-[42ch] text-[17.5px] text-muted">Rejoignez les premiers membres de CoeurUni. Laissez votre adresse et nous vous écrirons le jour de la sortie, sans autre message.</p>
          <div className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[28px] lg:block">
            <Image src="/img/communaute.jpg" alt="Un groupe de jeunes chrétiens devant une église" fill sizes="440px" className="object-cover object-[50%_45%]" />
          </div>
        </div>
        <div className="rounded-[28px] bg-white px-5 py-7 shadow-[0_24px_60px_-34px_rgb(40_23_70/0.45)] sm:px-8 sm:py-9">
          {platform === "out" ? (
            <div className="text-center">
              <h2 className="font-display text-[24px] font-semibold">L'application est disponible</h2>
              <p className="mt-2 text-[16px] text-muted">Téléchargez-la dès maintenant.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a href={stores.androidUrl} rel="noopener" className="inline-flex h-[52px] items-center gap-3 rounded-2xl bg-ink px-5 text-white"><GooglePlayIcon size={24} />Google Play</a>
                <a href={stores.iosUrl} rel="noopener" className="inline-flex h-[52px] items-center gap-3 rounded-2xl bg-ink px-5 text-white"><AppleIcon size={24} />App Store</a>
              </div>
            </div>
          ) : <WaitlistForm choices={waitlist} platform={platform} />}
        </div>
      </div>
    </section>
  );
}
