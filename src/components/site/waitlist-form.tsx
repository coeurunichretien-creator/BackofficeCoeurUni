"use client";
import { CheckCircle } from "@phosphor-icons/react";
import { startTransition, useActionState, useId, useState, type FormEvent, type ReactNode } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/(site)/prevenir/actions";
import { Turnstile, captchaEnabled } from "@/components/turnstile";
import { cx } from "@/lib/format";
import { AppleIcon, GooglePlayIcon } from "./store-icons";

export type WaitlistChoices = { confessions: string[]; countries: string[] };
type Platform = "android" | "ios";
const CONTROL = "h-12 w-full rounded-full border border-line bg-white px-5 text-[16px] text-ink placeholder:text-faint transition-colors hover:border-brand-300 focus:border-brand-500 focus:outline-none aria-[invalid=true]:border-danger";

/**
 * Formulaire « Me prévenir du lancement », sur sa propre page.
 * Il est rendu par le serveur : visible tout de suite et utilisable même avant le chargement du JavaScript.
 * `platform` fixe le téléphone quand une seule version reste à sortir ; sinon la personne peut le préciser.
 */
export function WaitlistForm({ choices, platform }: { choices: WaitlistChoices; platform: Platform | null }) {
  const id = useId();
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: "idle" });
  const [phone, setPhone] = useState<Platform | "">("");
  // Champs contrôlés : la saisie reste en place quand il faut corriger un champ.
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", whatsapp: "", confession: "", country: "", church: "" });
  const bind = (k: keyof typeof f) => ({ name: k, value: f[k], onChange: (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value })) });
  const [captcha, setCaptcha] = useState("");
  const errors = state.status === "error" ? state.errors : {};
  // Une fois le JavaScript chargé, on envoie nous-mêmes : React ne vide alors pas le formulaire (listes déroulantes comprises) quand il faut corriger un champ.
  // Avant son chargement, l'attribut action du formulaire prend le relais et l'envoie comme une page classique.
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); };

  if (state.status === "done") {
    return (
      <div role="status" className="py-6 text-center">
        <CheckCircle size={56} weight="fill" className="mx-auto text-ok" />
        <h2 className="mt-4 font-display text-[26px] font-semibold">{state.already ? "Vous êtes déjà inscrit" : `C'est noté, ${state.firstName}`}</h2>
        <p className="mx-auto mt-2 max-w-[38ch] text-[16.5px] text-muted">{state.already ? `L'adresse ${state.email} est déjà sur la liste d'attente : inutile de vous réinscrire. ` : state.mailed ? `Un e-mail de confirmation vient de partir vers ${state.email}. ` : ""}Nous vous écrirons le jour de la sortie de l'application.</p>
        <a href="/" className="mt-7 inline-flex h-12 items-center rounded-full bg-brand-600 px-8 text-[16px] font-semibold text-white transition-colors hover:bg-brand-700">Découvrir CoeurUni</a>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={submit} noValidate>
      <div className="space-y-4">
        <Row label="Prénom" error={errors.firstName} id={`${id}-fn`}><input id={`${id}-fn`} {...bind("firstName")} autoComplete="given-name" maxLength={40} required placeholder="Votre prénom" aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? `${id}-fn-e` : undefined} className={CONTROL} /></Row>
        <Row label="Nom" optional id={`${id}-ln`}><input id={`${id}-ln`} {...bind("lastName")} autoComplete="family-name" maxLength={40} placeholder="Votre nom" className={CONTROL} /></Row>
        <Row label="Adresse e-mail" error={errors.email} id={`${id}-em`}><input id={`${id}-em`} {...bind("email")} type="email" inputMode="email" autoComplete="email" maxLength={120} required placeholder="exemple@email.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-em-e` : undefined} className={CONTROL} /></Row>
        <Row label="Numéro WhatsApp" optional error={errors.whatsapp} hint="Avec l'indicatif du pays, par exemple +221 77 123 45 67." id={`${id}-wa`}><input id={`${id}-wa`} {...bind("whatsapp")} type="tel" inputMode="tel" autoComplete="tel" maxLength={30} placeholder="+221 77 123 45 67" aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? `${id}-wa-e` : `${id}-wa-h`} className={CONTROL} /></Row>
        <Row label="Confession chrétienne" error={errors.confession} id={`${id}-cf`}><Choice id={`${id}-cf`} {...bind("confession")} placeholder="Choisir sa confession" options={choices.confessions} invalid={!!errors.confession} /></Row>
        <Row label="Pays" error={errors.country} id={`${id}-co`}><Choice id={`${id}-co`} {...bind("country")} placeholder="Votre pays" options={choices.countries} invalid={!!errors.country} /></Row>
        <Row label="Église / Paroisse" optional id={`${id}-ch`}><input id={`${id}-ch`} {...bind("church")} maxLength={80} placeholder="Votre paroisse ou communauté" className={CONTROL} /></Row>
        {platform ? <input type="hidden" name="platform" value={platform} /> : (
          <fieldset>
            <legend className="mb-2 text-[15px] font-semibold">Votre téléphone <span className="font-normal text-muted">(facultatif)</span></legend>
            <div className="flex flex-wrap gap-2">
              {([["android", "Android", GooglePlayIcon], ["ios", "iPhone", AppleIcon]] as const).map(([v, label, Icon]) => (
                // Des boutons radio : ils fonctionnent aussi avant le chargement du JavaScript.
                <label key={v} className={cx("inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-[15px] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-300", phone === v ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300")}>
                  <input type="radio" name="platform" value={v} checked={phone === v} onChange={() => setPhone(v)} onClick={() => phone === v && setPhone("")} className="sr-only" /><Icon size={17} />{label}
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>
      {captchaEnabled && <div className="mt-5"><Turnstile onToken={setCaptcha} /><input type="hidden" name="captcha" value={captcha} /></div>}
      <p className="mt-5 text-[13.5px] leading-relaxed text-muted">En validant, j'accepte que CoeurUni utilise ces informations pour me prévenir du lancement de l'application. Consultez notre <a href="/confidentialite" className="font-medium text-brand-700 underline underline-offset-2">politique de confidentialité</a>.</p>
      {errors.form && <p role="alert" className="mt-4 rounded-2xl bg-danger-50 px-4 py-3 text-[14.5px] font-medium text-danger">{errors.form}</p>}
      <button type="submit" disabled={pending} className="mt-5 h-[52px] w-full rounded-full bg-brand-600 text-[16.5px] font-semibold text-white transition-colors hover:bg-brand-700 disabled:bg-brand-300">{pending ? "Envoi…" : "Me prévenir au lancement"}</button>
    </form>
  );
}

function Row({ label, optional, error, hint, id, children }: { label: string; optional?: boolean; error?: string; hint?: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-semibold">{label}{optional && <span className="font-normal text-muted"> (facultatif)</span>}</label>
      {children}
      {error ? <p id={`${id}-e`} className="mt-1.5 pl-5 text-[14px] font-medium text-danger">{error}</p>
        : hint && <p id={`${id}-h`} className="mt-1.5 pl-5 text-[14px] text-muted">{hint}</p>}
    </div>
  );
}

function Choice({ id, name, value, onChange, placeholder, options, invalid }: { id: string; name: string; value: string; onChange: (e: { target: { value: string } }) => void; placeholder: string; options: string[]; invalid: boolean }) {
  return (
    <div className="relative">
      <select id={id} name={name} value={value} onChange={onChange} required aria-invalid={invalid} aria-describedby={invalid ? `${id}-e` : undefined} className={cx(CONTROL, "appearance-none pr-12", !value && "text-faint")}>
        <option value="" disabled>{placeholder}</option>
        {options.map((o) => <option key={o} value={o} className="text-ink">{o}</option>)}
      </select>
      <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-5 size-4 -translate-y-1/2 text-muted"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}
