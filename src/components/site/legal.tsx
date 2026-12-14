import type { ReactNode } from "react";

/** Mise en page des pages légales. Les textes sont un point de départ, à faire relire par un juriste avant la mise en ligne. */
export function Legal({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="bg-white pt-[76px] text-ink"><div aria-hidden className="-mt-[76px] h-[76px] bg-[#0d0719]" /><article className="mx-auto max-w-[720px] px-5 pt-12 pb-24 sm:px-8">
      <h1 className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em]">{title}</h1>
      <p className="mt-3 text-[15px] text-faint">Dernière mise à jour : {updated}</p>
      <div className="mt-10 space-y-4 text-[17px] text-[#3f3555] [&_a]:font-medium [&_a]:text-brand-700 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-[23px] [&_h2]:font-semibold [&_h2]:text-ink [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">{children}</div>
    </article></div>
  );
}
