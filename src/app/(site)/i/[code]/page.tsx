import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyCode } from "@/components/site/copy-code";
import { AppleIcon, GooglePlayIcon } from "@/components/site/store-icons";
import { API } from "@/lib/server";
import { safeUrl, siteData } from "@/lib/site";

export const metadata: Metadata = {
  title: "Un proche vous invite sur CoeurUni",
  description: "Créez votre compte CoeurUni avec le code de parrainage de votre proche et recevez un Boost de bienvenue.",
  robots: { index: false, follow: false },
};
export const revalidate = 60;

/** Jours de Boost offerts au filleul, tels que réglés dans le back-office. */
async function boostDays(): Promise<number> {
  try {
    const r = await fetch(`${API}/v1/config`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    const days = r.ok ? Number((await r.json())?.referral?.boostDays) : NaN;
    return Number.isFinite(days) && days > 0 ? days : 3;
  } catch { return 3; }
}

/** Page ouverte par le lien d'invitation d'un membre : elle donne son code et la marche à suivre. */
export default async function Invitation({ params }: { params: Promise<{ code: string }> }) {
  const code = decodeURIComponent((await params).code).trim().toUpperCase();
  if (!/^[A-Z0-9-]{3,12}$/.test(code)) notFound();
  const [{ stores }, days] = await Promise.all([siteData(), boostDays()]);
  const android = stores.androidAvailable ? safeUrl(stores.androidUrl) : "", ios = stores.iosAvailable ? safeUrl(stores.iosUrl) : "";
  const steps = [
    android || ios ? "Téléchargez l'application CoeurUni." : "Installez l'application CoeurUni dès sa sortie.",
    "Créez votre compte et saisissez ce code dans le champ « Code de parrainage ».",
    `Complétez votre profil : vos ${days} jour${days > 1 ? "s" : ""} de Boost démarrent aussitôt.`,
  ];

  return (
    <section className="relative bg-mist pt-[76px]">
      <div className="mx-auto max-w-[640px] px-5 pt-8 pb-20 sm:px-8 lg:pt-14">
        <h1 className="font-display text-[clamp(2rem,8vw,2.75rem)] leading-[1.08] font-semibold text-ink">Un proche vous invite sur CoeurUni</h1>
        <p className="mt-4 text-[17.5px] text-muted">Rejoignez la communauté chrétienne avec son code de parrainage : {days} jour{days > 1 ? "s" : ""} de Boost vous {days > 1 ? "sont offerts" : "est offert"}, pour que votre profil soit mis en avant dans les rencontres.</p>
        <div className="mt-8 rounded-[28px] bg-white px-5 py-7 shadow-[0_24px_60px_-34px_rgb(40_23_70/0.45)] sm:px-8 sm:py-9">
          <CopyCode code={code} />
          <h2 className="mt-7 font-display text-[20px] font-semibold">Comment l'utiliser</h2>
          <ol className="mt-3 space-y-3">
            {steps.map((text, i) => (
              <li key={i} className="flex gap-3 text-[16px]">
                <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-100 text-[14px] font-semibold text-brand-800">{i + 1}</span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <div className="mt-7 flex flex-wrap gap-3">
            {android && <a href={android} rel="noopener" className="inline-flex h-[52px] items-center gap-3 rounded-2xl bg-ink px-5 text-white"><GooglePlayIcon size={24} />Google Play</a>}
            {ios && <a href={ios} rel="noopener" className="inline-flex h-[52px] items-center gap-3 rounded-2xl bg-ink px-5 text-white"><AppleIcon size={24} />App Store</a>}
            {(!android || !ios) && <Link href="/prevenir" className="inline-flex h-[52px] items-center rounded-2xl bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700">{android || ios ? "Me prévenir pour l'autre téléphone" : "Me prévenir de la sortie"}</Link>}
          </div>
          {!android && !ios && <p className="mt-3 text-[14.5px] text-muted">L'application arrive bientôt. Gardez ce code : il vous servira le jour de votre inscription.</p>}
        </div>
      </div>
    </section>
  );
}
