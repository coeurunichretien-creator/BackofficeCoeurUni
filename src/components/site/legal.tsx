import Link from "next/link";
import type { ReactNode } from "react";
import type { LegalPage } from "@/lib/site";

/** Gras, liens et adresse de contact à l'intérieur d'une ligne. Seuls les liens internes, https et mailto sont rendus. */
function inline(text: string, email: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\)|\{email\})/g).filter(Boolean).map((part, i) => {
    if (part === "{email}") return <a key={i} href={`mailto:${email}`}>{email}</a>;
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      if (/^\/[\w/-]*$/.test(href)) return <Link key={i} href={href}>{label}</Link>;
      if (/^(https:\/\/|mailto:)/i.test(href)) return <a key={i} href={href} rel="noopener noreferrer">{label}</a>;
      return label;
    }
    return part;
  });
}

/** Transforme le texte saisi dans le back-office en titres, paragraphes et listes. */
function blocks(text: string, email: string) {
  const out: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null, para: string[] = [];
  const flush = () => {
    if (list) { const L = list.ordered ? "ol" : "ul"; out.push(<L key={out.length}>{list.items.map((t, i) => <li key={i}>{inline(t, email)}</li>)}</L>); list = null; }
    if (para.length) { out.push(<p key={out.length}>{inline(para.join(" "), email)}</p>); para = []; }
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const bullet = /^[-•]\s+(.*)$/.exec(line), num = /^\d+[.)]\s+(.*)$/.exec(line);
    if (!line) flush();
    else if (line.startsWith("## ")) { flush(); out.push(<h2 key={out.length}>{line.slice(3)}</h2>); }
    else if (bullet || num) {
      const ordered = !!num;
      if (para.length || (list && list.ordered !== ordered)) flush();
      (list ??= { ordered, items: [] }).items.push((bullet ?? num)![1]);
    } else { if (list) flush(); para.push(line); }
  }
  flush();
  return out;
}

/** Mise en page des pages légales. Les textes se modifient dans le back-office ; ils sont à faire relire par un juriste avant la mise en ligne. */
export function Legal({ page, email }: { page: LegalPage; email: string }) {
  return (
    <div className="bg-white pt-[76px] text-ink"><div aria-hidden className="-mt-[76px] h-[76px] bg-[#0d0719]" /><article className="mx-auto max-w-[720px] px-5 pt-12 pb-24 sm:px-8">
      <h1 className="font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1.08] font-bold tracking-[-0.025em]">{page.title}</h1>
      {page.updated && <p className="mt-3 text-[15px] text-faint">Dernière mise à jour : {page.updated}</p>}
      <div className="mt-10 space-y-4 text-[17px] text-[#3f3555] [&_a]:font-medium [&_a]:text-brand-700 [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-[23px] [&_h2]:font-semibold [&_h2]:text-ink [&_li]:pl-1 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">{blocks(page.text, email)}</div>
    </article></div>
  );
}
