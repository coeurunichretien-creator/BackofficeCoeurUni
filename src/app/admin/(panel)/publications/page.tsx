"use client";
import { ImagesSquare, Star } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ContentStatus } from "@/components/labels";
import { Guard } from "@/components/shell";
import { Avatar, Badge, Button, Empty, ErrorNote, PageHeader, Pager, Panel, Rows, Search, Segmented, Select, useFeedback } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";
import { ago, day } from "@/lib/format";

type Type = "POST" | "STORY" | "PRAYER" | "COMMENT";
function Content() {
  const { say, ask } = useFeedback();
  const [type, setType] = useState<Type>("POST");
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [authorId, setAuthor] = useState("");
  useEffect(() => setAuthor(new URLSearchParams(location.search).get("auteur") ?? ""), []);
  const { data, error, reload } = useApi<{ total: number; items: any[] }>(`/content${qs({ type, status, q, page, authorId })}`);
  const change = async (c: any, to: string) => { try { await api("POST", `/content/${c.type}/${c.id}/status`, { status: to }); say(to === "VISIBLE" ? "Contenu remis en ligne." : to === "HIDDEN" ? "Contenu masqué." : "Contenu retiré."); reload(); } catch (e) { say((e as Error).message, "danger"); } };
  return (
    <>
      <PageHeader title="Publications des membres" description="Tout ce que les membres publient : fil d'actualité, stories, intentions de prière et commentaires.">
        <Segmented label="Type de contenu" value={type} onChange={(t) => { setType(t); setPage(1); }} options={[{ value: "POST", label: "Publications" }, { value: "STORY", label: "Stories" }, { value: "PRAYER", label: "Prières" }, { value: "COMMENT", label: "Commentaires" }]} />
      </PageHeader>
      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <Search value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Chercher dans le texte" />
          <Select aria-label="État" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-auto"><option value="">Tous les états</option><option value="VISIBLE">En ligne</option><option value="HIDDEN">Masqués</option><option value="REMOVED">Retirés</option></Select>
          {authorId && <Button size="sm" variant="secondary" onClick={() => setAuthor("")}>Un seul auteur : retirer le filtre</Button>}
        </div>
        {error ? <div className="p-4"><ErrorNote message={error} retry={reload} /></div> : !data ? <Rows /> : !data.items.length ? <Empty icon={<ImagesSquare size={24} />} title="Aucun contenu" text="Rien ne correspond à ces filtres." /> : (
          <ul className="divide-y divide-line/70">
            {data.items.map((c) => (
              <li key={c.id} className="flex gap-4 px-5 py-4">
                <Avatar name={c.author.name} url={c.author.photoUrl} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]"><Link href={`/admin/membres/${c.author.id}`} className="font-semibold hover:underline">{c.author.name}</Link><span className="text-[13px] text-muted">{ago(c.at)}{c.kind ? `, ${String(c.kind).toLowerCase()}` : ""}</span><ContentStatus status={c.status} />{c.featured && <Badge tone="brand"><Star size={12} weight="fill" />Mise en avant jusqu'au {day(c.featuredUntil)}</Badge>}</p>
                  {c.text && <p className="mt-1 max-w-[80ch] text-[14.5px] whitespace-pre-wrap">{c.text}</p>}
                  {c.imageUrl && <img src={c.imageUrl} alt="" loading="lazy" className="mt-2 max-h-56 rounded-xl border border-line" />}
                  {c.audioUrl && <audio controls preload="none" src={c.audioUrl} className="mt-2 h-10 w-full max-w-sm" />}
                  {c.thanks && <div className="mt-2 max-w-[80ch] rounded-xl border border-line bg-mist/60 px-3.5 py-2.5"><p className="text-[12.5px] font-semibold text-muted">Remerciement de l'auteur, {ago(c.thanks.at)}</p><p className="mt-0.5 text-[14.5px] whitespace-pre-wrap">{c.thanks.text}</p></div>}
                  {c.videoId && <a href={`https://www.youtube.com/watch?v=${c.videoId}`} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[13.5px] font-semibold text-brand-700 underline">Voir la vidéo YouTube</a>}
                  {c.stats && <p className="mt-1.5 text-[13px] text-faint">{c.stats}</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {c.status !== "VISIBLE" && <Button size="sm" variant="secondary" onClick={() => change(c, "VISIBLE")}>Remettre en ligne</Button>}
                  {c.status === "VISIBLE" && <Button size="sm" variant="secondary" onClick={() => change(c, "HIDDEN")}>Masquer</Button>}
                  {c.status !== "REMOVED" && <Button size="sm" variant="dangerSoft" onClick={() => change(c, "REMOVED")}>Retirer</Button>}
                  {c.thanks && <Button size="sm" variant="secondary" onClick={() => ask({ title: "Retirer ce remerciement ?", text: "Seul le mot de remerciement est supprimé ; l'intention de prière reste en ligne.", confirm: "Retirer le remerciement", danger: true, run: async () => { await api("DELETE", `/content/prayers/${c.id}/thanks`); reload(); }, done: "Remerciement retiré." })}>Retirer le remerciement</Button>}
                  {c.featured && <Button size="sm" variant="secondary" onClick={() => ask({ title: "Arrêter la mise en avant ?", text: "L'intention retrouve sa place normale sur le mur de prière. Aucun remboursement n'est déclenché.", confirm: "Arrêter la mise en avant", danger: true, run: async () => { await api("POST", `/content/prayers/${c.id}/unfeature`); reload(); }, done: "Mise en avant arrêtée." })}>Arrêter la mise en avant</Button>}
                </div>
              </li>
            ))}
          </ul>
        )}
        {data && <Pager page={page} size={25} total={data.total} onPage={setPage} />}
      </Panel>
    </>
  );
}
export default function Page() { return <Guard perms={["moderation"]}><Content /></Guard>; }
