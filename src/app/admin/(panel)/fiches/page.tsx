"use client";
import { BookOpenText, Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { Guard } from "@/components/shell";
import { Badge, Button, Drawer, Empty, ErrorNote, Field, ImageField, Input, PageHeader, Panel, Rows, Segmented, Select, Switch, Textarea, useFeedback } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";

const TYPES = { MIRACLE: "Miracle", PERSONNAGE: "Personnage biblique", SAINT: "Saint" } as const;
type Fiche = { id?: string; type: keyof typeof TYPES; title: string; ref: string; imageUrl: string | null; summary: string; body: string[]; lesson: string; position: number; published: boolean };
const NEW: Fiche = { type: "MIRACLE", title: "", ref: "", imageUrl: null, summary: "", body: [""], lesson: "", position: 0, published: true };

function Form({ initial, onDone }: { initial: Fiche; onDone: () => void }) {
  const { say, ask } = useFeedback();
  const [f, setF] = useState({ ...initial, text: initial.body.join("\n\n") });
  const [busy, setBusy] = useState(false);
  const body = f.text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const ok = f.title.trim().length >= 2 && f.summary.trim().length >= 5 && body.length > 0;
  const save = async () => {
    setBusy(true);
    const { text, id, ...data } = f; void text;
    try { await api(id ? "PUT" : "POST", id ? `/fiches/${id}` : "/fiches", { ...data, body }); say("Fiche enregistrée."); onDone(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Rubrique"><Select value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as Fiche["type"] })}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
        <Field label="Référence biblique ou époque"><Input value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} placeholder="Jean 2, 1-11" maxLength={80} /></Field>
      </div>
      <Field label="Titre"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={120} /></Field>
      <Field label="Résumé en une phrase" hint="Affiché sur la carte de la fiche."><Input value={f.summary} onChange={(e) => setF({ ...f, summary: e.target.value })} maxLength={300} /></Field>
      <ImageField value={f.imageUrl} onChange={(imageUrl) => setF({ ...f, imageUrl })} />
      <Field label="Récit" hint="Laissez une ligne vide entre deux paragraphes."><Textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} className="min-h-56" /></Field>
      <Field label="Ce que l'on retient"><Textarea value={f.lesson} onChange={(e) => setF({ ...f, lesson: e.target.value })} maxLength={600} className="min-h-20" /></Field>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Ordre d'affichage" hint="Les plus petits nombres d'abord."><Input type="number" value={f.position} onChange={(e) => setF({ ...f, position: +e.target.value || 0 })} /></Field></div>
      <Switch label="Publiée" hint="Décochée, la fiche n'apparaît pas dans l'application." checked={f.published} onChange={(published) => setF({ ...f, published })} />
      <div className="flex items-center gap-2 border-t border-line pt-4">
        <Button loading={busy} disabled={!ok} onClick={save}>Enregistrer la fiche</Button>
        {f.id && <Button variant="dangerSoft" className="ml-auto" icon={<Trash size={16} />} onClick={() => ask({ title: `Supprimer « ${f.title} » ?`, confirm: "Supprimer", danger: true, run: async () => { await api("DELETE", `/fiches/${f.id}`); onDone(); }, done: "Fiche supprimée." })}>Supprimer</Button>}
      </div>
    </div>
  );
}

function Fiches() {
  const [type, setType] = useState<"" | keyof typeof TYPES>("");
  const { data, error, reload } = useApi<{ items: (Fiche & { id: string })[] }>(`/fiches${qs({ type })}`);
  const [open, setOpen] = useState<Fiche | null>(null);
  return (
    <>
      <PageHeader title="Fiches bibliques" description="Miracles, personnages et saints présentés dans la rubrique Foi de l'application.">
        <Segmented label="Rubrique" value={type} onChange={setType} options={[{ value: "", label: "Toutes" }, { value: "MIRACLE", label: "Miracles" }, { value: "PERSONNAGE", label: "Personnages" }, { value: "SAINT", label: "Saints" }]} />
        <Button icon={<Plus size={16} weight="bold" />} onClick={() => setOpen({ ...NEW, type: type || "MIRACLE" })}>Nouvelle fiche</Button>
      </PageHeader>
      {error ? <ErrorNote message={error} retry={reload} /> : !data ? <Panel><Rows /></Panel> : !data.items.length ? <Panel><Empty icon={<BookOpenText size={24} />} title="Aucune fiche" text="Créez la première fiche de cette rubrique." action={<Button onClick={() => setOpen(NEW)}>Nouvelle fiche</Button>} /></Panel> : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((f) => (
            <li key={f.id}><button onClick={() => setOpen(f)} className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-line bg-white text-left transition-colors hover:border-brand-300">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-mist">{f.imageUrl && <img src={f.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}</div>
              <div className="flex flex-1 flex-col p-4"><div className="mb-1.5 flex items-center gap-1.5"><Badge tone="brand">{TYPES[f.type]}</Badge>{!f.published && <Badge tone="warn">Non publiée</Badge>}</div><p className="font-display text-[17px] leading-snug font-semibold group-hover:text-brand-700">{f.title}</p><p className="text-[13px] text-muted">{f.ref}</p><p className="mt-1.5 line-clamp-2 text-[14px] text-muted">{f.summary}</p></div>
            </button></li>
          ))}
        </ul>
      )}
      <Drawer wide open={!!open} onClose={() => setOpen(null)} title={open?.id ? "Modifier la fiche" : "Nouvelle fiche"}>{open && <Form key={open.id ?? "new"} initial={open} onDone={() => { setOpen(null); reload(); }} />}</Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["content"]}><Fiches /></Guard>; }
