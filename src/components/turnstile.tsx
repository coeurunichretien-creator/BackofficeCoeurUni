"use client";
import { useEffect, useRef } from "react";

const KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export const captchaEnabled = !!KEY;
/** Vérification anti-robots Cloudflare. N'affiche rien tant que la clé n'est pas configurée. */
export function Turnstile({ onToken }: { onToken: (t: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const cb = useRef(onToken); cb.current = onToken;
  useEffect(() => {
    if (!KEY || !box.current) return;
    const el = box.current;
    const render = () => (window as any).turnstile?.render(el, { sitekey: KEY, callback: (t: string) => cb.current(t), "expired-callback": () => cb.current("") });
    if ((window as any).turnstile) render();
    else { const s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = render; document.head.appendChild(s); }
  }, []);
  return KEY ? <div ref={box} className="min-h-[65px]" /> : null;
}
