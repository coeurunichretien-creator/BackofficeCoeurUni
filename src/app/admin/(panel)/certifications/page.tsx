"use client";
import { SealCheck } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { DOC, Flagged } from "@/components/labels";
import { Guard, useAdmin } from "@/components/shell";
import { Avatar, Badge, Button, Drawer, Empty, ErrorNote, Field, Info, PageHeader, Pager, Panel, Rows, Segmented, Table, Textarea, useFeedback, type Col } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";
import { ago, day } from "@/lib/format";

function Review({ id, onDone }: { id: string; onDone: () => void }) {
  const { data: c, error } = useApi(`/certifications/${id}`);
  const { say } = useFeedback();
  const [note, setNote] = useState("");
  const [refusing, setRefusing] = useState(false);
  const [busy, setBusy] = useState(false);
  const decide = async (approve: boolean) => {
    setBusy(true);
    try { await api("POST", `/certifications/${id}/review`, { approve, note: approve ? "" : note.trim() }); say(approve ? "Compte certifié. Le membre est prévenu." : "Demande refusée. Le membre reçoit le motif, les documents sont effacés."); onDone(); }
    catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  if (error) return <ErrorNote message={error} />;
  if (!c) return <Rows />;
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3"><Avatar name={c.user.name} url={c.user.photoUrl} size={52} /><div><Link href={`/admin/membres/${c.user.id}`} className="font-display text-[17px] font-semibold hover:underline">{c.user.name}</Link><p className="text-[13.5px] text-muted">{c.user.email}</p></div></div>
      <dl><Info label="Document fourni">{DOC[c.docType] ?? c.docType}</Info><Info label="Né(e) le, d'après le profil">{day(c.user.birthDate)}</Info><Info label="Lieu">{c.user.city}, {c.user.country}</Info><Info label="Demande reçue">{ago(c.createdAt)}</Info></dl>
      <p className="text-[13.5px] text-muted">Vérifiez que le visage du selfie est celui de la pièce et de la photo de profil, et que la date de naissance correspond.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {[["Selfie", c.selfieUrl], ["Pièce d'identité", c.idDocUrl]].map(([label, url]) => (
          <figure key={label}><figcaption className="mb-1.5 text-[13.5px] font-semibold">{label}</figcaption><a href={url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-line bg-mist"><img src={url} alt={label} className="aspect-[4/3] w-full object-contain" /></a></figure>
        ))}
      </div>
      <p className="text-[12.5px] text-faint">Ces liens expirent au bout de 5 minutes et votre consultation est enregistrée dans le journal.</p>
      {c.status === "PENDING" && (refusing ? (
        <div className="rounded-xl border border-line p-4">
          <Field label="Motif du refus, envoyé au membre" hint="Par exemple : « La photo de la pièce est floue, reprenez-la à la lumière du jour. »"><Textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} /></Field>
          <div className="mt-3 flex justify-end gap-2"><Button variant="secondary" onClick={() => setRefusing(false)}>Annuler</Button><Button variant="danger" loading={busy} disabled={note.trim().length < 5} onClick={() => decide(false)}>Refuser la demande</Button></div>
        </div>
      ) : <div className="flex gap-2"><Button className="flex-1" loading={busy} icon={<SealCheck size={17} />} onClick={() => decide(true)}>Certifier ce compte</Button><Button variant="secondary" onClick={() => setRefusing(true)}>Refuser</Button></div>)}
    </div>
  );
}

function Certifications() {
  const { refreshTodo } = useAdmin();
  const [status, setStatus] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const { data, error, loading, reload } = useApi<{ total: number; items: any[] }>(`/certifications${qs({ status, page })}`);
  const cols: Col<any>[] = [
    { head: "Membre", cell: (c) => <div className="flex items-center gap-3"><Avatar name={c.user.name} url={c.user.photoUrl} /><div><p className="font-semibold">{c.user.name}</p><p className="text-[13px] text-muted">{c.user.gender === "FEMME" ? "Femme" : "Homme"}, {c.user.age} ans, {c.user.country}</p></div>{c.user.flagged && <Flagged />}</div> },
    { head: "Document", cell: (c) => DOC[c.docType] ?? c.docType },
    { head: status === "PENDING" ? "Reçue" : "Traitée", cell: (c) => <span className="text-muted">{ago(status === "PENDING" ? c.createdAt : c.reviewedAt)}</span> },
    ...(status === "REJECTED" ? [{ head: "Motif", cell: (c: any) => <span className="text-muted">{c.note}</span> }] : []),
    { head: "", align: "right", cell: (c) => status === "PENDING" ? <Badge tone="warn">À vérifier</Badge> : null },
  ];
  return (
    <>
      <PageHeader title="Certifications" description="Chaque demande contient un selfie et une pièce d'identité. Les documents restent privés et ne sont jamais visibles des membres.">
        <Segmented label="État" value={status} onChange={(s) => { setStatus(s); setPage(1); }} options={[{ value: "PENDING", label: "À vérifier" }, { value: "APPROVED", label: "Certifiés" }, { value: "REJECTED", label: "Refusés" }]} />
      </PageHeader>
      <Panel>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={status === "REJECTED" ? undefined : (c) => setOpen(c.id)} empty={<Empty icon={<SealCheck size={24} />} title={status === "PENDING" ? "Aucune demande en attente" : "Rien ici pour l'instant"} text={status === "PENDING" ? "Les nouvelles demandes apparaîtront ici, de la plus ancienne à la plus récente." : undefined} />} />
        {data && <Pager page={page} size={25} total={data.total} onPage={setPage} />}
      </Panel>
      <Drawer open={!!open} onClose={() => setOpen(null)} title="Demande de certification">{open && <Review id={open} onDone={() => { setOpen(null); reload(); refreshTodo(); }} />}</Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["certifications"]}><Certifications /></Guard>; }
