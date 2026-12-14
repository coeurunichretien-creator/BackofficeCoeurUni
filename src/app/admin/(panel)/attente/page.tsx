"use client";
import { DownloadSimple, EnvelopeSimple, PaperPlaneTilt, Trash } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Guard, useAdmin } from "@/components/shell";
import { Badge, Button, Empty, Field, IconButton, Input, Modal, PageHeader, Pager, Panel, Search, Select, Switch, Table, Textarea, useFeedback, type Col } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";
import { dateTime, num } from "@/lib/format";

type Row = { id: string; email: string; platform: string; createdAt: string; notifiedAt: string | null };
type Counts = { all: number; android: number; ios: number; none: number; pending: number };
const PHONE: Record<string, string> = { android: "Android", ios: "iPhone", none: "Non précisé" };
const phone = (p: string) => PHONE[p] ?? "Non précisé";
const FIRST = { title: "CoeurUni est disponible", body: "Bonne nouvelle : l'application CoeurUni est sortie.\n\nVous pouvez la télécharger dès maintenant, créer votre profil gratuitement et rencontrer des chrétiens qui cherchent, comme vous, une relation sérieuse.", link: true, platform: "", onlyNew: false };

function Waitlist() {
  const { can } = useAdmin();
  const { say } = useFeedback();
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState("");
  const [notified, setNotified] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi<{ total: number; items: Row[]; counts: Counts }>(`/waitlist${qs({ q, platform, notified, page, size: 50 })}`);
  const [form, setForm] = useState<typeof FIRST | null>(null);
  const [busy, setBusy] = useState(false);
  const write = can("broadcasts");
  const c = data?.counts;
  // Nombre exact de destinataires du message en cours de rédaction.
  const [target, setTarget] = useState(0);
  const who = form ? `${form.platform}|${form.onlyNew}` : null;
  useEffect(() => {
    if (!who) return;
    const [p, onlyNew] = who.split("|");
    let live = true;
    api<{ total: number }>("GET", `/waitlist${qs({ platform: p, notified: onlyNew === "true" ? "no" : "", size: 1 })}`).then((r) => { if (live) setTarget(r.total); }).catch(() => { if (live) setTarget(0); });
    return () => { live = false; };
  }, [who]);

  const remove = async (w: Row) => {
    if (!confirm(`Retirer ${w.email} de la liste d'attente ?`)) return;
    try { await api("DELETE", `/waitlist/${w.id}`); say("Adresse retirée de la liste."); await reload(); } catch (e) { say((e as Error).message, "danger"); }
  };
  const send = async () => {
    if (!form) return;
    setBusy(true);
    try {
      const r = await api<{ count: number }>("POST", "/waitlist/notify", { title: form.title, body: form.body, link: form.link, onlyNew: form.onlyNew, ...(form.platform ? { platform: form.platform } : {}) });
      say(`Envoi lancé pour ${num(r.count)} inscrit${r.count > 1 ? "s" : ""}. Suivez-le dans Journal, « E-mails envoyés ».`);
      setForm(null);
      setTimeout(reload, 2500);
    } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  const exportCsv = async () => {
    try {
      const r = await api<{ items: Omit<Row, "id">[] }>("GET", `/waitlist/export${qs({ platform, notified })}`);
      const csv = ["Adresse e-mail;Téléphone;Inscrit le;Prévenu le", ...r.items.map((w) => [w.email, phone(w.platform), new Date(w.createdAt).toLocaleString("fr-FR"), w.notifiedAt ? new Date(w.notifiedAt).toLocaleString("fr-FR") : ""].join(";"))].join("\n");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
      a.download = "liste-attente-coeuruni.csv";
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) { say((e as Error).message, "danger"); }
  };

  const cols: Col<Row>[] = [
    { head: "Adresse e-mail", cell: (w) => <span className="font-medium">{w.email}</span> },
    { head: "Téléphone", cell: (w) => (w.platform ? phone(w.platform) : <span className="text-faint">Non précisé</span>) },
    { head: "Inscrit le", cell: (w) => <span className="whitespace-nowrap text-muted">{dateTime(w.createdAt)}</span> },
    { head: "Annonce", cell: (w) => (w.notifiedAt ? <Badge tone="ok">Prévenu le {new Date(w.notifiedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</Badge> : <Badge>Pas encore prévenu</Badge>) },
    ...(write ? [{ head: "", cell: (w: Row) => <div className="flex justify-end"><IconButton label={`Retirer ${w.email}`} onClick={() => remove(w)}><Trash size={16} /></IconButton></div> }] : []),
  ];
  return (
    <>
      <PageHeader title="Liste d'attente" description="Les personnes qui ont laissé leur adresse sur le site pour être prévenues de la sortie de l'application. Chacune reçoit un e-mail de confirmation à l'inscription.">
        {write && <Button variant="secondary" icon={<DownloadSimple size={16} />} onClick={exportCsv} disabled={!c?.all}>Exporter</Button>}
        {write && <Button icon={<PaperPlaneTilt size={16} />} onClick={() => setForm({ ...FIRST })} disabled={!c?.all}>Prévenir les inscrits</Button>}
      </PageHeader>
      <dl className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {([["Inscrits", c?.all], ["Android", c?.android], ["iPhone", c?.ios], ["Pas encore prévenus", c?.pending]] as const).map(([label, n]) => (
          <div key={label} className="rounded-2xl border border-line bg-white px-4 py-3.5"><dt className="text-[13.5px] text-muted">{label}</dt><dd className="tnum mt-0.5 font-display text-[26px] leading-tight font-semibold">{n === undefined ? "–" : num(n)}</dd></div>
        ))}
      </dl>
      <Panel>
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <Search value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Adresse e-mail" />
          <Select aria-label="Téléphone" className="w-auto" value={platform} onChange={(e) => { setPlatform(e.target.value); setPage(1); }}><option value="">Tous les téléphones</option><option value="android">Android</option><option value="ios">iPhone</option><option value="none">Non précisé</option></Select>
          <Select aria-label="Annonce" className="w-auto" value={notified} onChange={(e) => { setNotified(e.target.value); setPage(1); }}><option value="">Prévenus ou non</option><option value="no">Pas encore prévenus</option><option value="yes">Déjà prévenus</option></Select>
        </div>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} empty={<Empty icon={<EnvelopeSimple size={24} />} title={c?.all ? "Aucune adresse ne correspond" : "Personne ne s'est encore inscrit"} text={c?.all ? undefined : "Les adresses laissées dans le formulaire « Me prévenir » du site apparaîtront ici."} />} />
        {data && <Pager page={page} size={50} total={data.total} onPage={setPage} />}
      </Panel>

      <Modal open={!!form} onClose={() => setForm(null)} title="Prévenir les inscrits" width={560} footer={<><Button variant="secondary" onClick={() => setForm(null)}>Annuler</Button><Button loading={busy} disabled={!form || form.title.trim().length < 3 || form.body.trim().length < 5 || !target} icon={<PaperPlaneTilt size={16} />} onClick={send}>Envoyer à {num(target)} inscrit{target > 1 ? "s" : ""}</Button></>}>
        {form && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Destinataires"><Select value={form.platform} onChange={(e) => setForm({ ...form, platform: e.target.value })}><option value="">Tous les inscrits</option><option value="android">Android seulement</option><option value="ios">iPhone seulement</option><option value="none">Téléphone non précisé</option></Select></Field>
              <div className="self-end pb-1"><Switch label="Seulement ceux pas encore prévenus" checked={form.onlyNew} onChange={(onlyNew) => setForm({ ...form, onlyNew })} /></div>
            </div>
            <Field label="Objet de l'e-mail" hint={`${form.title.length} / 80`}><Input value={form.title} maxLength={80} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="Message" hint={`${form.body.length} / 1500. Une ligne vide sépare deux paragraphes.`}><Textarea value={form.body} maxLength={1500} onChange={(e) => setForm({ ...form, body: e.target.value })} className="min-h-44" /></Field>
            <Switch label="Ajouter le bouton « Télécharger l'application »" hint="Il mène à la page d'accueil du site, où s'affichent les boutons App Store et Google Play activés dans Réglages, « Téléchargement »." checked={form.link} onChange={(link) => setForm({ ...form, link })} />
          </div>
        )}
      </Modal>
    </>
  );
}
export default function Page() { return <Guard perms={["stats", "broadcasts"]}><Waitlist /></Guard>; }
