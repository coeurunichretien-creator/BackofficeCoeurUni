"use client";
import { CheckCircle } from "@phosphor-icons/react";
import { useState } from "react";
import { Turnstile, captchaEnabled } from "@/components/turnstile";
import { cx } from "@/lib/format";
import { AppleIcon, GooglePlayIcon } from "./store-icons";

type Stores = { androidUrl: string; iosUrl: string; androidAvailable: boolean; iosAvailable: boolean };
const STORE = "inline-flex h-[52px] items-center gap-3 rounded-2xl px-5 text-left transition-colors";

/** Boutons des stores quand les applications sont sorties ; sinon, inscription pour être prévenu. Tout se règle dans le back-office. */
export function GetApp({ stores, dark, id }: { stores: Stores; dark?: boolean; id: string }) {
  const android = stores.androidAvailable && stores.androidUrl, ios = stores.iosAvailable && stores.iosUrl;
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState<"" | "android" | "ios">("");
  const [captcha, setCaptcha] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [mailed, setMailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const missing = !android && !ios ? "both" : !android ? "android" : !ios ? "ios" : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Écrivez une adresse e-mail complète, par exemple prenom@exemple.com.");
    setState("busy"); setError(null);
    try {
      const r = await fetch("/api/waitlist", { method: "POST", headers: { "content-type": "application/json", "x-cu": "1" }, body: JSON.stringify({ email: email.trim(), platform: missing === "both" ? platform : missing, captcha }) });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.message ?? "L'inscription n'a pas abouti. Réessayez dans un instant.");
      setMailed(!!(await r.json().catch(() => null))?.mailed);
      setState("done");
    } catch (err) { setError((err as Error).message); setState("idle"); }
  };

  return (
    <div className="max-w-[460px] min-w-0">
      {(android || ios) && (
        <div className="flex flex-wrap gap-3">
          {android && <a href={stores.androidUrl} rel="noopener" className={cx(STORE, dark ? "bg-white text-ink hover:bg-brand-100" : "bg-ink text-white hover:bg-brand-800")}><GooglePlayIcon size={26} /><span className="leading-tight"><span className="block text-[12px] opacity-75">Disponible sur</span><span className="block font-display text-[17px] font-semibold">Google Play</span></span></a>}
          {ios && <a href={stores.iosUrl} rel="noopener" className={cx(STORE, dark ? "bg-white text-ink hover:bg-brand-100" : "bg-ink text-white hover:bg-brand-800")}><AppleIcon size={27} className="-mt-0.5" /><span className="leading-tight"><span className="block text-[12px] opacity-75">Télécharger dans</span><span className="block font-display text-[17px] font-semibold">l'App Store</span></span></a>}
        </div>
      )}
      {missing && (state === "done" ? (
        <p role="status" className={cx("flex items-start gap-2.5 rounded-2xl px-4 py-3.5 text-[15px] font-medium", (android || ios) && "mt-4", dark ? "bg-white/10 text-white" : "bg-ok-50 text-ok")}><CheckCircle size={22} weight="fill" className="mt-px shrink-0" /><span>C'est noté. {mailed ? `Un e-mail de confirmation vient de partir vers ${email.trim()}, et nous` : "Nous"} vous écrirons le jour de la sortie.</span></p>
      ) : (
        <form onSubmit={submit} noValidate className={cx((android || ios) && "mt-5")}>
          <label htmlFor={id} className={cx("mb-2 block text-[15px] font-semibold", dark ? "text-white" : "text-ink")}>
            {missing === "both" ? "L'application arrive bientôt. Recevez un e-mail le jour de sa sortie." : `La version ${missing === "android" ? "Android" : "iPhone"} arrive bientôt. Recevez un e-mail à sa sortie.`}
          </label>
          <div className={cx("flex gap-2 rounded-2xl p-1.5", dark ? "bg-white" : "border border-line bg-white shadow-[0_8px_30px_-18px_rgb(40_23_70/0.45)]")}>
            <input id={id} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Votre e-mail" aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-3 text-[16px] text-ink placeholder:text-faint focus:outline-none" />
            <button type="submit" disabled={state === "busy"} className="h-11 shrink-0 rounded-xl bg-brand-600 px-4 text-[15px] font-semibold text-white transition-colors hover:bg-brand-700 disabled:bg-brand-300">{state === "busy" ? "Envoi…" : "Me prévenir"}</button>
          </div>
          {missing === "both" && (
            <>
              <fieldset className="mt-3 flex min-w-0 flex-wrap items-center gap-2">
                <legend className="sr-only">Votre téléphone</legend>
                {([["android", "Google Play", GooglePlayIcon], ["ios", "App Store", AppleIcon]] as const).map(([v, label, Icon]) => (
                  <button key={v} type="button" aria-pressed={platform === v} onClick={() => setPlatform(platform === v ? "" : v)} className={cx("inline-flex h-10 items-center gap-2 rounded-full border px-3.5 text-[14.5px] font-semibold transition-colors", platform === v ? (dark ? "border-white bg-white text-brand-800" : "border-brand-500 bg-brand-50 text-brand-700") : dark ? "border-white/30 text-white hover:border-white/70" : "border-line bg-white text-ink hover:border-brand-300")}><Icon size={17} />{label}</button>
                ))}
              </fieldset>
              <p aria-live="polite" className={cx("text-[14px] font-medium", platform && "mt-2.5", dark ? "text-brand-200" : "text-brand-700")}>{platform ? `Bientôt disponible sur ${platform === "android" ? "Google Play" : "l'App Store"}. Laissez votre e-mail, nous vous préviendrons le jour de la sortie.` : ""}</p>
            </>
          )}
          {captchaEnabled && <div className="mt-3"><Turnstile onToken={setCaptcha} /></div>}
          {error && <p id={`${id}-err`} role="alert" className={cx("mt-2.5 text-[14px] font-medium", dark ? "text-[#ffc9d2]" : "text-danger")}>{error}</p>}
        </form>
      ))}
    </div>
  );
}
