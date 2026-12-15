"use client";
import { Flag } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { ContentStatus, ConvLink, RECEIPT, TARGET, UserStatus } from "@/components/labels";
import { Guard, useAdmin } from "@/components/shell";
import { Avatar, Badge, Button, Drawer, Empty, ErrorNote, Field, Input, PageHeader, Pager, Panel, Rows, Segmented, Select, Table, useFeedback, type Col } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";
import { ago, cx, dateTime } from "@/lib/format";

const clean = (s: string) => s.replace("[démo] ", "");
const ACTIONS = [
  { value: "dismiss", label: "Classer sans suite", hint: "Le contenu reste en ligne (il est rétabli s'il avait été masqué automatiquement)." },
  { value: "remove", label: "Retirer le contenu", hint: "Le contenu disparaît de l'application. L'auteur garde son compte." },
  { value: "suspend", label: "Retirer et suspendre l'auteur", hint: "L'auteur est déconnecté pour la durée choisie et reçoit le motif par e-mail." },
  { value: "ban", label: "Fermer le compte de l'auteur", hint: "Fermeture définitive. À réserver aux arnaques, faux profils et récidives." },
];

function Detail({ id, onDone }: { id: string; onDone: () => void }) {
  const { data: r, error } = useApi(`/reports/${id}`);
  const { say } = useFeedback();
  const [action, setAction] = useState("remove");
  const [note, setNote] = useState("");
  const [days, setDays] = useState("7");
  const [busy, setBusy] = useState(false);
  if (error) return <ErrorNote message={error} />;
  if (!r) return <Rows />;
  const isUser = r.targetType === "USER";
  const choices = ACTIONS.filter((a) => !(isUser && a.value === "remove"));
  const current = isUser && action === "remove" ? "suspend" : action;
  const run = async () => {
    setBusy(true);
    try { await api("POST", `/reports/${id}/resolve`, { action: current, note: note.trim(), days: +days }); say("Signalement traité."); onDone(); }
    catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  const person = (label: string, u: any, extra?: React.ReactNode) => u && (
    <div className="flex items-center gap-3 rounded-xl border border-line p-3"><Avatar name={u.name} url={u.photoUrl} /><div className="min-w-0 flex-1"><p className="text-[12.5px] text-muted">{label}</p><Link href={`/admin/membres/${u.id}`} className="block truncate font-semibold hover:underline">{u.name}</Link></div>{extra}<UserStatus status={u.status} /></div>
  );
  return (
    <div className="space-y-5">
      <div><Badge tone="warn">{clean(r.reason)}</Badge>{r.details && <p className="mt-2 text-[14.5px] text-ink">« {r.details} »</p>}<p className="mt-1 text-[13px] text-muted">Signalé {ago(r.createdAt)}{r.otherReports.length > 0 && `, et ${r.otherReports.length} autre${r.otherReports.length > 1 ? "s" : ""} signalement${r.otherReports.length > 1 ? "s" : ""} sur la même cible`}</p></div>
      <div className="space-y-2">{person("Membre visé", r.accused, r.accusedOpenReports > 1 && <Badge tone="danger">{r.accusedOpenReports} signalements ouverts</Badge>)}{person("Signalé par", r.reporter)}</div>
      {r.target && (
        <div><p className="mb-1.5 flex items-center gap-2 text-[13.5px] font-semibold">{TARGET[r.targetType]} visé<ContentStatus status={r.target.status} /></p>
          <div className="rounded-xl border border-line bg-mist/60 p-4 text-[14.5px] whitespace-pre-wrap">{r.target.text || <span className="text-faint">Sans texte</span>}{r.target.imageUrl && <img src={r.target.imageUrl} alt="Image du contenu signalé" className="mt-3 max-h-72 rounded-lg" />}{r.target.audioUrl && <audio controls preload="none" src={r.target.audioUrl} className="mt-3 w-full" />}{r.target.audioUrl && r.targetType === "MESSAGE" && <span className="mt-1 block text-[12.5px] text-faint">Message vocal{r.target.audioSec ? ` de ${r.target.audioSec} s` : ""}</span>}{r.target.thanks && <span className="mt-3 block border-t border-line pt-3"><span className="block text-[12.5px] font-semibold text-muted">Remerciement de l'auteur</span>{r.target.thanks}</span>}</div>
          <p className="mt-1 text-[12.5px] text-faint">Publié le {dateTime(r.target.at)}{r.target.receipt && `, ${RECEIPT[r.target.receipt].toLowerCase()}`}</p></div>
      )}
      {r.context.length > 0 && (
        <div><p className="mb-1.5 flex items-center gap-2 text-[13.5px] font-semibold">Conversation autour du message{r.conversation && <ConvLink link={r.conversation.link} />}</p>
          <div className="space-y-1.5 rounded-xl border border-line p-3">{r.context.map((m: any, i: number) => <p key={i} className={cx("w-fit max-w-[85%] rounded-2xl px-3 py-1.5 text-[14px]", m.mine ? "bg-danger-50 text-ink" : "ml-auto bg-mist text-muted")}>{m.audioUrl ? <><span className="block text-[12.5px]">Message vocal{m.audioSec ? `, ${m.audioSec} s` : ""}</span><audio controls preload="none" src={m.audioUrl} className="mt-1 h-9 w-56 max-w-full" /></> : m.text}{m.receipt && <span className="mt-0.5 block text-right text-[11.5px] text-faint">{RECEIPT[m.receipt]}</span>}</p>)}</div>
          <p className="mt-1 text-[12.5px] text-faint">En rose : les messages du membre visé. Cette lecture est enregistrée dans le journal.</p></div>
      )}
      {r.status === "OPEN" ? (
        <fieldset className="space-y-2 border-t border-line pt-4">
          <legend className="mb-2 font-display text-[16px] font-semibold">Décision</legend>
          {choices.map((a) => (
            <label key={a.value} className={cx("flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors", current === a.value ? "border-brand-500 bg-brand-50" : "border-line hover:border-brand-200")}>
              <input type="radio" name="action" className="mt-1 accent-[#6a40b0]" checked={current === a.value} onChange={() => setAction(a.value)} />
              <span><span className="block font-semibold">{a.label}</span><span className="text-[13px] text-muted">{a.hint}</span></span>
            </label>
          ))}
          {current === "suspend" && <Field label="Durée de la suspension" className="pt-2"><Select value={days} onChange={(e) => setDays(e.target.value)}><option value="3">3 jours</option><option value="7">7 jours</option><option value="30">30 jours</option><option value="90">90 jours</option></Select></Field>}
          {current !== "dismiss" && <Field label={current === "remove" ? "Note interne (facultatif)" : "Motif envoyé au membre"} className="pt-2"><Input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} /></Field>}
          <Button className="mt-3 w-full" variant={current === "dismiss" || current === "remove" ? "primary" : "danger"} loading={busy} disabled={(current === "suspend" || current === "ban") && note.trim().length < 5} onClick={run}>Appliquer la décision</Button>
        </fieldset>
      ) : <p className="rounded-xl bg-mist px-4 py-3 text-[14px] text-muted">Traité le {dateTime(r.handledAt)} : {r.resolution}</p>}
    </div>
  );
}

function Reports() {
  const { refreshTodo } = useAdmin();
  const [status, setStatus] = useState<"OPEN" | "RESOLVED" | "DISMISSED">("OPEN");
  const [targetType, setType] = useState("");
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const { data, error, loading, reload } = useApi<{ total: number; items: any[] }>(`/reports${qs({ status, targetType, page })}`);
  const cols: Col<any>[] = [
    { head: "Motif", cell: (r) => <div><p className="font-semibold">{clean(r.reason)}</p>{r.details && <p className="max-w-[44ch] truncate text-[13px] text-muted">{r.details}</p>}</div> },
    { head: "Cible", cell: (r) => <Badge>{TARGET[r.targetType]}</Badge> },
    { head: "Membre visé", cell: (r) => r.accused ? <div className="flex items-center gap-2"><Avatar name={r.accused.name} url={r.accused.photoUrl} size={28} /><span>{r.accused.name}</span>{r.accusedOpenReports > 1 && <Badge tone="danger">{r.accusedOpenReports}</Badge>}</div> : <span className="text-faint">—</span> },
    { head: "Par", cell: (r) => <span className="text-muted">{r.reporter?.name ?? "Compte supprimé"}</span> },
    { head: "Reçu", cell: (r) => <span className="whitespace-nowrap text-muted">{ago(r.createdAt)}</span> },
  ];
  return (
    <>
      <PageHeader title="Signalements" description="Les plus anciens d'abord. Un contenu signalé plusieurs fois est masqué automatiquement en attendant votre décision.">
        <Select aria-label="Type de cible" value={targetType} onChange={(e) => { setType(e.target.value); setPage(1); }} className="w-auto"><option value="">Toutes les cibles</option>{Object.entries(TARGET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        <Segmented label="État" value={status} onChange={(s) => { setStatus(s); setPage(1); }} options={[{ value: "OPEN", label: "À traiter" }, { value: "RESOLVED", label: "Sanctionnés" }, { value: "DISMISSED", label: "Sans suite" }]} />
      </PageHeader>
      <Panel>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={(r) => setOpen(r.id)} empty={<Empty icon={<Flag size={24} />} title={status === "OPEN" ? "Aucun signalement à traiter" : "Rien ici pour l'instant"} />} />
        {data && <Pager page={page} size={25} total={data.total} onPage={setPage} />}
      </Panel>
      <Drawer open={!!open} onClose={() => setOpen(null)} title="Signalement">{open && <Detail id={open} onDone={() => { setOpen(null); reload(); refreshTodo(); }} />}</Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["moderation"]}><Reports /></Guard>; }
