"use client";
import { CheckCircle, X } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Turnstile, captchaEnabled } from "@/components/turnstile";
import { cx } from "@/lib/format";
import { AppleIcon, GooglePlayIcon } from "./store-icons";

export type WaitlistChoices = { confessions: string[]; countries: string[] };
type Platform = "" | "android" | "ios";
type Form = { firstName: string; lastName: string; email: string; confession: string; country: string; church: string; platform: Platform };
type Errors = Partial<Record<keyof Form | "form", string>>;

const EMPTY: Form = { firstName: "", lastName: "", email: "", confession: "", country: "", church: "", platform: "" };
const CONTROL = "h-12 w-full rounded-full border border-line bg-white px-5 text-[16px] text-ink placeholder:text-faint transition-colors hover:border-brand-300 focus:border-brand-500 focus:outline-none aria-[invalid=true]:border-danger";

/** Mêmes règles que l'API : on prévient avant l'envoi plutôt qu'après. */
function check(f: Form): Errors {
  const e: Errors = {};
  if (!f.firstName.trim()) e.firstName = "Indiquez votre prénom.";
  if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = "Écrivez une adresse e-mail complète, par exemple prenom@exemple.com.";
  if (!f.confession) e.confession = "Choisissez votre confession.";
  if (!f.country) e.country = "Choisissez votre pays.";
  return e;
}

/**
 * Inscription à la liste d'attente, dans une fenêtre par-dessus la page.
 * `platform` fixe le téléphone quand une seule version reste à sortir ; sinon la personne peut le préciser.
 */
export function WaitlistDialog({ open, onClose, onDone, choices, platform }: { open: boolean; onClose: () => void; onDone: (email: string, mailed: boolean) => void; choices: WaitlistChoices; platform: Platform | null }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [f, setF] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [captcha, setCaptcha] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ email: string; mailed: boolean } | null>(null);

  // La fenêtre native gère le focus, la touche Échap et l'inertie du reste de la page ; on bloque en plus le défilement derrière.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); document.documentElement.style.overflow = "hidden"; }
    if (!open && d.open) d.close();
    return () => { document.documentElement.style.overflow = ""; };
  }, [open]);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => { setF((x) => ({ ...x, [k]: v })); if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined })); };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = check(f);
    if (Object.keys(e).length) {
      setErrors(e);
      ref.current?.querySelector<HTMLElement>(`[name="${Object.keys(e)[0]}"]`)?.focus();
      return;
    }
    setBusy(true); setErrors({});
    try {
      const body = { ...f, firstName: f.firstName.trim(), lastName: f.lastName.trim(), email: f.email.trim(), church: f.church.trim(), platform: platform ?? f.platform, captcha };
      const r = await fetch("/api/waitlist", { method: "POST", headers: { "content-type": "application/json", "x-cu": "1" }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => null);
      if (!r.ok) throw new Error(data?.message ?? "L'inscription n'a pas abouti. Réessayez dans un instant.");
      setDone({ email: body.email, mailed: !!data?.mailed });
      onDone(body.email, !!data?.mailed);
    } catch (err) { setErrors({ form: (err as Error).message }); } finally { setBusy(false); }
  };

  const close = () => { onClose(); if (done) { setF(EMPTY); setDone(null); } };

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-t`}
      onClose={close}
      onClick={(e) => { if (e.target === ref.current) close(); }}
      className="m-auto max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] max-w-[520px] overflow-y-auto overscroll-contain rounded-[28px] bg-white p-0 text-ink shadow-[0_30px_80px_-30px_rgb(28_15_51/0.55)] backdrop:bg-brand-950/55 backdrop:backdrop-blur-[2px] open:animate-up"
    >
      <div className="relative px-6 pt-7 pb-6 sm:px-8 sm:pt-8">
        <button type="button" onClick={close} aria-label="Fermer" className="absolute top-4 right-4 grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink"><X size={20} /></button>
        {done ? (
          <div role="status" className="py-6 text-center">
            <CheckCircle size={52} weight="fill" className="mx-auto text-ok" />
            <h2 id={`${id}-t`} className="mt-4 font-display text-[24px] font-semibold">C'est noté{f.firstName.trim() ? `, ${f.firstName.trim()}` : ""}</h2>
            <p className="mx-auto mt-2 max-w-[36ch] text-[16px] text-muted">{done.mailed ? `Un e-mail de confirmation vient de partir vers ${done.email}. ` : ""}Nous vous écrirons le jour de la sortie de l'application.</p>
            <button type="button" onClick={close} className="mt-7 h-12 rounded-full bg-brand-600 px-8 text-[16px] font-semibold text-white transition-colors hover:bg-brand-700">Fermer</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <header className="pr-8 text-center sm:px-6">
              <img src="/brand/logo-light.webp" alt="CoeurUni" width={135} height={30} className="mx-auto h-[30px] w-auto" />
              <h2 id={`${id}-t`} className="mt-4 font-display text-[23px] leading-tight font-semibold">L'application arrive bientôt</h2>
              <p className="mt-2 text-[15.5px] text-muted">Rejoignez les premiers membres et soyez prévenu dès le lancement.</p>
            </header>
            <div className="mt-6 space-y-4 border-t border-line pt-6">
              <Row label="Prénom" error={errors.firstName} id={`${id}-fn`}><input id={`${id}-fn`} name="firstName" autoComplete="given-name" maxLength={40} value={f.firstName} onChange={(e) => set("firstName", e.target.value)} placeholder="Votre prénom" aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? `${id}-fn-e` : undefined} className={CONTROL} /></Row>
              <Row label="Nom" optional id={`${id}-ln`}><input id={`${id}-ln`} name="lastName" autoComplete="family-name" maxLength={40} value={f.lastName} onChange={(e) => set("lastName", e.target.value)} placeholder="Votre nom" className={CONTROL} /></Row>
              <Row label="Adresse e-mail" error={errors.email} id={`${id}-em`}><input id={`${id}-em`} name="email" type="email" inputMode="email" autoComplete="email" maxLength={120} value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="exemple@email.com" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${id}-em-e` : undefined} className={CONTROL} /></Row>
              <Row label="Confession chrétienne" error={errors.confession} id={`${id}-cf`}><Choice id={`${id}-cf`} name="confession" value={f.confession} onChange={(v) => set("confession", v)} placeholder="Choisir sa confession" options={choices.confessions} invalid={!!errors.confession} /></Row>
              <Row label="Pays" error={errors.country} id={`${id}-co`}><Choice id={`${id}-co`} name="country" value={f.country} onChange={(v) => set("country", v)} placeholder="Votre pays" options={choices.countries} invalid={!!errors.country} /></Row>
              <Row label="Église / Paroisse" optional id={`${id}-ch`}><input id={`${id}-ch`} name="church" maxLength={80} value={f.church} onChange={(e) => set("church", e.target.value)} placeholder="Votre paroisse ou communauté" className={CONTROL} /></Row>
              {platform === null && (
                <fieldset>
                  <legend className="mb-2 text-[15px] font-semibold">Votre téléphone <span className="font-normal text-muted">(facultatif)</span></legend>
                  <div className="flex flex-wrap gap-2">
                    {([["android", "Android", GooglePlayIcon], ["ios", "iPhone", AppleIcon]] as const).map(([v, label, Icon]) => (
                      <button key={v} type="button" aria-pressed={f.platform === v} onClick={() => set("platform", f.platform === v ? "" : v)} className={cx("inline-flex h-11 items-center gap-2 rounded-full border px-4 text-[15px] font-semibold transition-colors", f.platform === v ? "border-brand-500 bg-brand-50 text-brand-700" : "border-line bg-white text-ink hover:border-brand-300")}><Icon size={17} />{label}</button>
                    ))}
                  </div>
                </fieldset>
              )}
            </div>
            {captchaEnabled && <div className="mt-5"><Turnstile onToken={setCaptcha} /></div>}
            <p className="mt-5 text-[13.5px] leading-relaxed text-muted">En validant, j'accepte que CoeurUni utilise ces informations pour me prévenir du lancement de l'application. Consultez notre <a href="/confidentialite" target="_blank" className="font-medium text-brand-700 underline underline-offset-2">politique de confidentialité</a>.</p>
            {errors.form && <p role="alert" className="mt-4 rounded-2xl bg-danger-50 px-4 py-3 text-[14.5px] font-medium text-danger">{errors.form}</p>}
            <button type="submit" disabled={busy} className="mt-5 h-[52px] w-full rounded-full bg-brand-600 text-[16.5px] font-semibold text-white transition-colors hover:bg-brand-700 disabled:bg-brand-300">{busy ? "Envoi…" : "Me prévenir au lancement"}</button>
          </form>
        )}
      </div>
    </dialog>
  );
}

function Row({ label, optional, error, id, children }: { label: string; optional?: boolean; error?: string; id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-semibold">{label}{optional && <span className="font-normal text-muted"> (facultatif)</span>}</label>
      {children}
      {error && <p id={`${id}-e`} className="mt-1.5 pl-5 text-[14px] font-medium text-danger">{error}</p>}
    </div>
  );
}

function Choice({ id, name, value, onChange, placeholder, options, invalid }: { id: string; name: string; value: string; onChange: (v: string) => void; placeholder: string; options: string[]; invalid: boolean }) {
  return (
    <div className="relative">
      <select id={id} name={name} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} aria-describedby={invalid ? `${id}-e` : undefined} className={cx(CONTROL, "appearance-none pr-12", !value && "text-faint")}>
        <option value="" disabled>{placeholder}</option>
        {options.map((o) => <option key={o} value={o} className="text-ink">{o}</option>)}
      </select>
      <svg aria-hidden viewBox="0 0 16 16" className="pointer-events-none absolute top-1/2 right-5 size-4 -translate-y-1/2 text-muted"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}
