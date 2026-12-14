"use client";
import { PlayCircle, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { Guard } from "@/components/shell";
import { Badge, Button, Drawer, Empty, Field, Input, PageHeader, Pager, Panel, Search, Select, Switch, Table, useFeedback, type Col } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";
import { useSettings } from "@/lib/config";
import { day } from "@/lib/format";

type Video = { id?: string; url: string; youtubeId?: string; title: string; channel: string; category: string; minutes: number; sponsored: boolean; sponsorName: string | null; sponsoredUntil: string | null; position: number; published: boolean };
const ytId = (url: string) => url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/|live\/)([\w-]{11})/)?.[1] ?? (/^[\w-]{11}$/.test(url.trim()) ? url.trim() : null);

function Form({ initial, categories, onDone }: { initial: Video; categories: string[]; onDone: () => void }) {
  const { say, ask } = useFeedback();
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState(false);
  const id = ytId(f.url);
  const save = async () => {
    setBusy(true);
    const { id: vid, youtubeId, ...data } = f; void youtubeId;
    try { await api(vid ? "PUT" : "POST", vid ? `/videos/${vid}` : "/videos", { ...data, sponsoredUntil: f.sponsored && f.sponsoredUntil ? f.sponsoredUntil : null }); say("Vidéo enregistrée."); onDone(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <Field label="Lien YouTube" error={f.url && !id ? "Ce lien n'est pas un lien YouTube valide." : null}><Input value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" /></Field>
      {id && <div className="overflow-hidden rounded-xl border border-line"><iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title="Aperçu de la vidéo" className="aspect-video w-full" allowFullScreen /></div>}
      <Field label="Titre"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={140} /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Chaîne" className="sm:col-span-1"><Input value={f.channel} onChange={(e) => setF({ ...f, channel: e.target.value })} maxLength={80} /></Field>
        <Field label="Catégorie"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{[...new Set([...categories, f.category])].filter(Boolean).map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Durée en minutes"><Input type="number" min={0} value={f.minutes} onChange={(e) => setF({ ...f, minutes: +e.target.value || 0 })} /></Field>
      </div>
      <div className="space-y-3 rounded-xl border border-line p-4">
        <Switch label="Vidéo sponsorisée" hint="Affichée en premier dans sa catégorie avec la mention « Sponsorisé »." checked={f.sponsored} onChange={(sponsored) => setF({ ...f, sponsored })} />
        {f.sponsored && <div className="grid gap-4 sm:grid-cols-2"><Field label="Annonceur"><Input value={f.sponsorName ?? ""} onChange={(e) => setF({ ...f, sponsorName: e.target.value })} maxLength={80} /></Field><Field label="Fin de la campagne" hint="Vide : sans date de fin."><Input type="date" value={f.sponsoredUntil?.slice(0, 10) ?? ""} onChange={(e) => setF({ ...f, sponsoredUntil: e.target.value || null })} /></Field></div>}
      </div>
      <Field label="Ordre d'affichage" className="max-w-40"><Input type="number" value={f.position} onChange={(e) => setF({ ...f, position: +e.target.value || 0 })} /></Field>
      <Switch label="Publiée" checked={f.published} onChange={(published) => setF({ ...f, published })} />
      <div className="flex items-center gap-2 border-t border-line pt-4">
        <Button loading={busy} disabled={!id || f.title.trim().length < 2 || !f.category} onClick={save}>Enregistrer la vidéo</Button>
        {f.id && <Button variant="dangerSoft" className="ml-auto" onClick={() => ask({ title: "Supprimer cette vidéo ?", confirm: "Supprimer", danger: true, run: async () => { await api("DELETE", `/videos/${f.id}`); onDone(); }, done: "Vidéo supprimée." })}>Supprimer</Button>}
      </div>
    </div>
  );
}

function Videos() {
  const s = useSettings();
  const cats: string[] = s?.lists.videoCategories ?? [];
  const [f, setF] = useState({ q: "", category: "", sponsored: "", page: 1 });
  const { data, error, loading, reload } = useApi<{ total: number; items: any[] }>(`/videos${qs({ ...f, sponsored: f.sponsored === "1" })}`);
  const [open, setOpen] = useState<Video | null>(null);
  const cols: Col<any>[] = [
    { head: "Vidéo", cell: (v) => <div className="flex items-center gap-3"><img src={`https://i.ytimg.com/vi/${v.youtubeId}/mqdefault.jpg`} alt="" loading="lazy" className="h-12 w-[86px] shrink-0 rounded-md bg-mist object-cover" /><div className="min-w-0"><p className="max-w-[46ch] truncate font-semibold">{v.title}</p><p className="text-[13px] text-muted">{v.channel}, {v.minutes} min</p></div></div> },
    { head: "Catégorie", cell: (v) => <Badge>{v.category}</Badge> },
    { head: "Campagne", cell: (v) => v.sponsored ? <div><Badge tone="brand">Sponsorisée</Badge><p className="mt-0.5 text-[13px] text-muted">{v.sponsorName}{v.sponsoredUntil ? `, jusqu'au ${day(v.sponsoredUntil)}` : ""}</p></div> : <span className="text-faint">—</span> },
    { head: "État", cell: (v) => v.published ? <Badge tone="ok">Publiée</Badge> : <Badge tone="warn">Non publiée</Badge> },
  ];
  return (
    <>
      <PageHeader title="Vidéos" description="Vidéos YouTube proposées dans la rubrique Foi, et campagnes sponsorisées."><Button icon={<Plus size={16} weight="bold" />} onClick={() => setOpen({ url: "", title: "", channel: "", category: cats[0] ?? "", minutes: 0, sponsored: false, sponsorName: null, sponsoredUntil: null, position: 0, published: true })}>Ajouter une vidéo</Button></PageHeader>
      <Panel>
        <div className="flex flex-wrap gap-2 border-b border-line p-4">
          <Search value={f.q} onChange={(q) => setF({ ...f, q, page: 1 })} placeholder="Titre ou chaîne" />
          <Select aria-label="Catégorie" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value, page: 1 })} className="w-auto"><option value="">Toutes les catégories</option>{cats.map((c) => <option key={c}>{c}</option>)}</Select>
          <Select aria-label="Campagnes" value={f.sponsored} onChange={(e) => setF({ ...f, sponsored: e.target.value, page: 1 })} className="w-auto"><option value="">Toutes les vidéos</option><option value="1">Sponsorisées</option></Select>
        </div>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={(v) => setOpen({ ...v, url: `https://www.youtube.com/watch?v=${v.youtubeId}` })} empty={<Empty icon={<PlayCircle size={24} />} title="Aucune vidéo" />} />
        {data && <Pager page={f.page} size={25} total={data.total} onPage={(page) => setF({ ...f, page })} />}
      </Panel>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.id ? "Modifier la vidéo" : "Ajouter une vidéo"}>{open && <Form key={open.id ?? "new"} initial={open} categories={cats} onDone={() => { setOpen(null); reload(); }} />}</Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["content"]}><Videos /></Guard>; }
