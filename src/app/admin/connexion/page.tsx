"use client";
import { ArrowLeft, LockKey, ShieldCheck } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Turnstile, captchaEnabled } from "@/components/turnstile";
import { Button, Field, Input, Wordmark } from "@/components/ui";
import { session } from "@/lib/api";

export default function Login() {
  const [step, setStep] = useState<"password" | "code">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState("");
  const [code, setCode] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const codeInput = useRef<HTMLInputElement>(null);

  const enter = () => { const back = new URLSearchParams(location.search).get("retour"); window.location.href = back?.startsWith("/admin") ? back : "/admin"; };
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      if (step === "password") {
        const r = await session("login", { email, password, captcha });
        if (r.step === "done") return enter();
        setSentTo(r.sentTo); setStep("code"); setPassword("");
        setTimeout(() => codeInput.current?.focus(), 50);
      } else { await session("verify", { code }); enter(); }
    } catch (err) { setError((err as Error).message); setCode(""); }
    finally { setBusy(false); }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative hidden overflow-hidden bg-brand-900 lg:block">
        <img src="/img/foi.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-900/70 to-brand-900/40" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Wordmark size={22} />
          <figure className="max-w-[30ch]">
            <blockquote className="font-verse text-[38px] leading-[1.15] italic">« Que tout ce que vous faites se fasse avec amour. »</blockquote>
            <figcaption className="mt-4 text-[15px] text-[#cdbfe8]">1 Corinthiens 16, 14</figcaption>
          </figure>
        </div>
      </div>
      <main className="flex items-center justify-center bg-white px-6 py-12">
        <form onSubmit={submit} className="w-full max-w-[380px]" noValidate>
          <Wordmark className="mb-10 text-brand-800 lg:hidden" />
          {step === "password" ? (
            <>
              <span className="mb-5 grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700"><LockKey size={22} /></span>
              <h1 className="font-display text-[28px] leading-tight font-semibold">Back-office CoeurUni</h1>
              <p className="mt-1.5 mb-7 text-muted">Connectez-vous avec votre compte d'administrateur.</p>
              <div className="space-y-4">
                <Field label="Adresse e-mail"><Input type="email" autoComplete="username" autoFocus required value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" /></Field>
                <Field label="Mot de passe"><Input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="h-11" /></Field>
                <Turnstile onToken={setCaptcha} />
              </div>
            </>
          ) : (
            <>
              <span className="mb-5 grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700"><ShieldCheck size={22} /></span>
              <h1 className="font-display text-[28px] leading-tight font-semibold">Entrez le code reçu</h1>
              <p className="mt-1.5 mb-7 text-muted">Un code à 6 chiffres vient d'être envoyé à <strong className="font-semibold text-ink">{sentTo}</strong>. Il est valable 10 minutes.</p>
              <Field label="Code de connexion">
                <Input ref={codeInput} inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className="tnum h-14 text-center font-display text-[26px] tracking-[0.4em]" />
              </Field>
            </>
          )}
          {error && <p role="alert" className="mt-4 rounded-[10px] bg-danger-50 px-3 py-2.5 text-[14px] font-medium text-danger">{error}</p>}
          <Button type="submit" loading={busy} disabled={step === "password" ? !email || !password || (captchaEnabled && !captcha) : code.length !== 6} className="mt-6 h-11 w-full">{step === "password" ? "Continuer" : "Se connecter"}</Button>
          {step === "code" && <button type="button" onClick={() => { setStep("password"); setError(null); }} className="mt-4 flex items-center gap-1.5 text-[14px] font-semibold text-brand-700 hover:underline"><ArrowLeft size={15} />Revenir au mot de passe</button>}
          <p className="mt-10 text-[13px] leading-relaxed text-faint">Accès réservé à l'équipe CoeurUni. Chaque connexion et chaque action sensible sont enregistrées.</p>
        </form>
      </main>
    </div>
  );
}
