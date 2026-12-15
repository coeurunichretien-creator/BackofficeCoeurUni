import { BellRinging } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import { cx } from "@/lib/format";
import { AppleIcon, GooglePlayIcon } from "./store-icons";

type Stores = { androidUrl: string; iosUrl: string; androidAvailable: boolean; iosAvailable: boolean };
const STORE = "inline-flex h-[52px] items-center gap-3 rounded-2xl px-5 text-left transition-colors";

/**
 * Boutons des stores quand les applications sont sorties ; sinon, lien vers la page « Me prévenir ».
 * C'est un simple lien rendu par le serveur : il fonctionne dès l'affichage, même avant le chargement du JavaScript.
 */
export function GetApp({ stores, dark }: { stores: Stores; dark?: boolean }) {
  const android = stores.androidAvailable && stores.androidUrl, ios = stores.iosAvailable && stores.iosUrl;
  const missing = !android && !ios ? "both" : !android ? "android" : !ios ? "ios" : null;

  return (
    <div className="max-w-[460px] min-w-0">
      {(android || ios) && (
        <div className="flex flex-wrap gap-3">
          {android && <a href={stores.androidUrl} rel="noopener" className={cx(STORE, dark ? "bg-white text-ink hover:bg-brand-100" : "bg-ink text-white hover:bg-brand-800")}><GooglePlayIcon size={26} /><span className="leading-tight"><span className="block text-[12px] opacity-75">Disponible sur</span><span className="block font-display text-[17px] font-semibold">Google Play</span></span></a>}
          {ios && <a href={stores.iosUrl} rel="noopener" className={cx(STORE, dark ? "bg-white text-ink hover:bg-brand-100" : "bg-ink text-white hover:bg-brand-800")}><AppleIcon size={27} className="-mt-0.5" /><span className="leading-tight"><span className="block text-[12px] opacity-75">Télécharger dans</span><span className="block font-display text-[17px] font-semibold">l'App Store</span></span></a>}
        </div>
      )}
      {missing && (
        <div className={cx((android || ios) && "mt-5")}>
          <p className={cx("mb-3 text-[15px] font-semibold", dark ? "text-white" : "text-ink")}>
            {missing === "both" ? "L'application arrive bientôt. Recevez un e-mail le jour de sa sortie." : `La version ${missing === "android" ? "Android" : "iPhone"} arrive bientôt. Recevez un e-mail à sa sortie.`}
          </p>
          <Link href="/prevenir" className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-brand-600 px-6 text-[16px] font-semibold text-white shadow-[0_12px_30px_-14px_rgb(84_49_143/0.8)] transition-colors hover:bg-brand-700">
            <BellRinging size={20} weight="fill" />Me prévenir du lancement
          </Link>
        </div>
      )}
    </div>
  );
}
