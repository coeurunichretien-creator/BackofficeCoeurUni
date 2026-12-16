"use client";

import { Check, Copy } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

/** Le code de parrainage, copiable d'un clic ; si la copie est refusée, le code reste sélectionnable à la main. */
export function CopyCode({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setState("done"); } catch { setState("failed"); }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2500);
  };
  return (
    <div className="rounded-[22px] bg-brand-50 p-5">
      <p className="text-[14px] font-medium text-brand-700">Votre code de parrainage</p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <span className="min-w-0 flex-1 font-display text-[clamp(1.5rem,6.4vw,2rem)] font-bold tracking-wide whitespace-nowrap text-brand-800 select-all">{code}</span>
        <button type="button" onClick={copy} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-[15px] font-semibold text-brand-700 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600">
          {state === "done" ? <Check size={17} weight="bold" /> : <Copy size={17} />}{state === "done" ? "Copié" : "Copier"}
        </button>
      </div>
      <p role="status" className="text-[13.5px] text-muted empty:hidden">{state === "failed" ? "La copie n'a pas abouti : sélectionnez le code à la main." : null}</p>
    </div>
  );
}
