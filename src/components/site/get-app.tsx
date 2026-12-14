"use client";
import { BellRinging, CheckCircle } from "@phosphor-icons/react";
import { useState } from "react";
import { cx } from "@/lib/format";
import { AppleIcon, GooglePlayIcon } from "./store-icons";
import { WaitlistDialog, type WaitlistChoices } from "./waitlist-dialog";

type Stores = { androidUrl: string; iosUrl: string; androidAvailable: boolean; iosAvailable: boolean };
const STORE = "inline-flex h-[52px] items-center gap-3 rounded-2xl px-5 text-left transition-colors";

/** Boutons des stores quand les applications sont sorties ; sinon, inscription pour être prévenu. Tout se règle dans le back-office. */
export function GetApp({ stores, choices, dark }: { stores: Stores; choices: WaitlistChoices; dark?: boolean }) {
  const android = stores.androidAvailable && stores.androidUrl, ios = stores.iosAvailable && stores.iosUrl;
  const missing = !android && !ios ? "both" : !android ? "android" : !ios ? "ios" : null;
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<{ email: string; mailed: boolean } | null>(null);

  return (
    <div className="max-w-[460px] min-w-0">
      {(android || ios) && (
        <div className="flex flex-wrap gap-3">
          {android && <a href={stores.androidUrl} rel="noopener" className={cx(STORE, dark ? "bg-white text-ink hover:bg-brand-100" : "bg-ink text-white hover:bg-brand-800")}><GooglePlayIcon size={26} /><span className="leading-tight"><span className="block text-[12px] opacity-75">Disponible sur</span><span className="block font-display text-[17px] font-semibold">Google Play</span></span></a>}
          {ios && <a href={stores.iosUrl} rel="noopener" className={cx(STORE, dark ? "bg-white text-ink hover:bg-brand-100" : "bg-ink text-white hover:bg-brand-800")}><AppleIcon size={27} className="-mt-0.5" /><span className="leading-tight"><span className="block text-[12px] opacity-75">Télécharger dans</span><span className="block font-display text-[17px] font-semibold">l'App Store</span></span></a>}
        </div>
      )}
      {missing && (done ? (
        <p role="status" className={cx("flex items-start gap-2.5 rounded-2xl px-4 py-3.5 text-[15px] font-medium", (android || ios) && "mt-4", dark ? "bg-white/10 text-white" : "bg-ok-50 text-ok")}><CheckCircle size={22} weight="fill" className="mt-px shrink-0" /><span>C'est noté. {done.mailed ? `Un e-mail de confirmation vient de partir vers ${done.email}, et nous` : "Nous"} vous écrirons le jour de la sortie.</span></p>
      ) : (
        <div className={cx((android || ios) && "mt-5")}>
          <p className={cx("mb-3 text-[15px] font-semibold", dark ? "text-white" : "text-ink")}>
            {missing === "both" ? "L'application arrive bientôt. Recevez un e-mail le jour de sa sortie." : `La version ${missing === "android" ? "Android" : "iPhone"} arrive bientôt. Recevez un e-mail à sa sortie.`}
          </p>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-brand-600 px-6 text-[16px] font-semibold text-white shadow-[0_12px_30px_-14px_rgb(84_49_143/0.8)] transition-colors hover:bg-brand-700">
            <BellRinging size={20} weight="fill" />Me prévenir du lancement
          </button>
        </div>
      ))}
      {missing && <WaitlistDialog open={open} onClose={() => setOpen(false)} onDone={(email, mailed) => setDone({ email, mailed })} choices={choices} platform={missing === "both" ? null : missing} />}
    </div>
  );
}
