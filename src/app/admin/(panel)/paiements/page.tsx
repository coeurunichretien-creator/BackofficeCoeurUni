"use client";
import { CreditCard } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { PAY_KIND, PAY_STATUS } from "@/components/labels";
import { Guard, useAdmin } from "@/components/shell";
import { Badge, Button, Drawer, Empty, Info, PageHeader, Pager, Panel, Search, Segmented, Select, Table, useFeedback, type Col } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";
import { dateTime, fcfa } from "@/lib/format";

function Payments() {
  const { admin } = useAdmin();
  const { ask } = useFeedback();
  const [f, setF] = useState({ status: "", kind: "", q: "", page: 1 });
  const { data, error, loading, reload } = useApi<{ total: number; sum: number; items: any[] }>(`/payments${qs(f)}`);
  const [open, setOpen] = useState<any>(null);
  const canSettle = ["SUPER_ADMIN", "ADMIN", "FINANCE"].includes(admin.role);
  const done = () => { setOpen(null); reload(); };
  const cols: Col<any>[] = [
    { head: "Référence", cell: (p) => <span className="tnum font-mono text-[13px]">{p.ref}</span> },
    { head: "Membre", cell: (p) => <div><p className="font-semibold">{p.user.name}</p><p className="max-w-[220px] truncate text-[13px] text-muted" title={p.user.email}>{p.user.email}</p></div> },
    { head: "Achat", cell: (p) => <div><Badge tone={p.kind === "PREMIUM" ? "gold" : "neutral"}>{PAY_KIND[p.kind]}</Badge><p className="mt-0.5 max-w-[34ch] truncate text-[13px] text-muted">{p.label}</p></div> },
    { head: "Moyen", cell: (p) => <span className="text-muted capitalize">{p.method}</span> },
    { head: "Date", cell: (p) => <span className="whitespace-nowrap text-muted">{dateTime(p.createdAt)}</span> },
    { head: "État", cell: (p) => <Badge tone={PAY_STATUS[p.status].tone}>{PAY_STATUS[p.status].label}</Badge> },
    { head: "Montant", align: "right", cell: (p) => <span className="font-semibold">{fcfa(p.amount)}</span> },
  ];
  return (
    <>
      <PageHeader title="Paiements" description={data ? `${fcfa(data.sum)} encaissés sur cette sélection.` : "Tous les paiements passés dans l'application."} />
      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <Segmented label="État" value={f.status} onChange={(status) => setF({ ...f, status, page: 1 })} options={[{ value: "", label: "Tous" }, { value: "SUCCEEDED", label: "Payés" }, { value: "PENDING", label: "En attente" }, { value: "FAILED", label: "Échoués" }, { value: "REFUNDED", label: "Remboursés" }]} />
          <Select aria-label="Type d'achat" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value, page: 1 })} className="w-auto"><option value="">Tous les achats</option>{Object.entries(PAY_KIND).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
          <div className="ml-auto"><Search value={f.q} onChange={(q) => setF({ ...f, q, page: 1 })} placeholder="Référence, e-mail, libellé" /></div>
        </div>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={setOpen} empty={<Empty icon={<CreditCard size={24} />} title="Aucun paiement" text="Rien ne correspond à ces filtres." />} />
        {data && <Pager page={f.page} size={25} total={data.total} onPage={(page) => setF({ ...f, page })} />}
      </Panel>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? `Paiement ${open.ref}` : ""}>
        {open && <div className="space-y-5">
          <div className="flex items-end justify-between"><p className="tnum font-display text-[30px] font-semibold">{fcfa(open.amount)}</p><Badge tone={PAY_STATUS[open.status].tone}>{PAY_STATUS[open.status].label}</Badge></div>
          <dl>
            <Info label="Membre"><Link className="text-brand-700 underline" href={`/admin/membres/${open.user.id}`}>{open.user.name}</Link></Info>
            <Info label="Achat">{open.label || PAY_KIND[open.kind]}</Info><Info label="Moyen de paiement"><span className="capitalize">{open.method}</span></Info><Info label="Prestataire">{open.provider}</Info><Info label="Référence du prestataire">{open.providerRef ?? "—"}</Info><Info label="Créé le">{dateTime(open.createdAt)}</Info><Info label="Payé le">{dateTime(open.paidAt)}</Info>
            {open.failReason && <Info label={open.status === "REFUNDED" ? "Note de remboursement" : "Motif d'échec"}>{open.failReason}</Info>}
          </dl>
          {canSettle && open.status === "PENDING" && (
            <div className="rounded-xl border border-line p-4"><p className="font-display font-semibold">Régulariser à la main</p><p className="mt-1 text-[13.5px] text-muted">À utiliser si le prestataire confirme le paiement mais que l'application ne l'a pas reçu. Sans action, un paiement en attente est abandonné au bout de 30 minutes.</p>
              <div className="mt-3 flex gap-2">
                <Button onClick={() => ask({ title: "Confirmer ce paiement ?", text: "L'achat est livré tout de suite au membre.", confirm: "Confirmer le paiement", reason: { label: "Justification (visible dans le journal)", placeholder: "Paiement confirmé par le prestataire, référence…" }, run: async (note) => { await api("POST", `/payments/${open.id}/settle`, { success: true, note }); done(); }, done: "Paiement confirmé, achat livré." })}>Confirmer</Button>
                <Button variant="secondary" onClick={() => ask({ title: "Marquer ce paiement comme échoué ?", confirm: "Marquer échoué", danger: true, reason: { label: "Justification" }, run: async (note) => { await api("POST", `/payments/${open.id}/settle`, { success: false, note }); done(); }, done: "Paiement marqué échoué." })}>Marquer échoué</Button>
              </div></div>
          )}
          {canSettle && open.status === "SUCCEEDED" && <Button variant="dangerSoft" onClick={() => ask({ title: "Marquer comme remboursé ?", text: "Faites d'abord le remboursement chez votre prestataire de paiement. Cette action met la comptabilité à jour et, pour un billet, libère les places.", confirm: "Marquer remboursé", danger: true, reason: { label: "Raison du remboursement" }, run: async (note) => { await api("POST", `/payments/${open.id}/refund`, { note }); done(); }, done: "Paiement marqué remboursé." })}>Marquer comme remboursé</Button>}
        </div>}
      </Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["payments"]}><Payments /></Guard>; }
