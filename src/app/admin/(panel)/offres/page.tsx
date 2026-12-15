"use client";
import { PencilSimple, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { Guard } from "@/components/shell";
import { Badge, Button, ErrorNote, Field, IconButton, Input, Modal, PageHeader, Panel, PanelHead, Rows, Switch, useFeedback } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { cx, fcfa } from "@/lib/format";

type Plan = { id?: string; kind: "PREMIUM" | "PRO" | "BOOST" | "PRAYER" | "FEATURE"; label: string; months: number; days: number; price: number; note: string; badge: string; position: number; active: boolean };
const KINDS: { kind: Plan["kind"]; title: string; text: string; sub: boolean }[] = [
  { kind: "PREMIUM", title: "Premium", text: "L'abonnement des membres : onglet Découverte, likes illimités, voir qui les a likés, filtres avancés, messages vocaux plus longs.", sub: true },
  { kind: "PRO", title: "CoeurUni Pro", text: "L'abonnement des organisateurs : événements illimités, tableau de bord, validation des billets.", sub: true },
  { kind: "BOOST", title: "Mise en avant d'un profil (Boost)", text: "Met un profil en avant dans les rencontres pendant quelques jours.", sub: false },
  { kind: "PRAYER", title: "Mise en avant d'une intention de prière", text: "Place l'intention de son auteur en tête du mur de prière, avec la mention « mise en avant ».", sub: false },
  { kind: "FEATURE", title: "Mise en avant d'un événement (à la une)", text: "Place un événement en tête de liste et sur l'accueil. Les organisateurs Pro ont une réduction, réglée dans « Frais de service ».", sub: false },
];

function Plans() {
  const { say, ask } = useFeedback();
  const { data, error, reload } = useApi<{ items: (Plan & { id: string })[] }>("/plans");
  const [edit, setEdit] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const sub = edit ? KINDS.find((k) => k.kind === edit.kind)!.sub : false;
  const save = async () => {
    if (!edit) return;
    setBusy(true);
    const { id, ...body } = edit;
    try { await api(id ? "PUT" : "POST", id ? `/plans/${id}` : "/plans", { ...body, months: sub ? body.months : 0, days: sub ? 0 : body.days }); say("Offre enregistrée. Le nouveau prix s'applique tout de suite dans l'application."); setEdit(null); reload(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="Offres et prix" description="Les prix affichés dans l'application viennent d'ici. Un changement s'applique aux prochains achats, jamais aux abonnements en cours." />
      {error && <ErrorNote message={error} retry={reload} />}
      {!data ? <Panel><Rows /></Panel> : (
        <div className="grid gap-5 lg:grid-cols-2">
          {KINDS.map((k) => {
            const plans = data.items.filter((p) => p.kind === k.kind);
            return (
              <Panel key={k.kind} className={cx(k.kind === "PREMIUM" && "border-gold-100")}>
                <PanelHead title={k.title} description={k.text} action={<Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => setEdit({ kind: k.kind, label: "", months: k.sub ? 1 : 0, days: k.sub ? 0 : 1, price: 1000, note: "", badge: "", position: plans.length, active: true })}>Ajouter</Button>} />
                <ul className="divide-y divide-line/70">
                  {plans.map((p) => (
                    <li key={p.id} className={cx("flex items-center gap-3 px-5 py-3", !p.active && "opacity-55")}>
                      <div className="min-w-0 flex-1"><p className="flex items-center gap-2 font-semibold">{p.label}{p.badge && <Badge tone={k.kind === "PREMIUM" ? "gold" : "brand"}>{p.badge}</Badge>}{!p.active && <Badge>Masquée</Badge>}</p>{p.note && <p className="text-[13px] text-muted">{p.note}</p>}</div>
                      <span className="tnum font-display text-[18px] font-semibold">{fcfa(p.price)}</span>
                      <IconButton label={`Modifier ${p.label}`} onClick={() => setEdit(p)}><PencilSimple size={17} /></IconButton>
                    </li>
                  ))}
                  {!plans.length && <li className="px-5 py-6 text-[14px] text-muted">Aucune offre : cette option n'est pas vendue dans l'application.</li>}
                </ul>
              </Panel>
            );
          })}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? "Modifier l'offre" : "Nouvelle offre"} width={520} footer={<>
        {edit?.id && <Button variant="dangerSoft" className="mr-auto" onClick={() => { const p = edit; setEdit(null); ask({ title: `Supprimer l'offre « ${p.label} » ?`, text: "Les achats déjà faits ne sont pas touchés. Pour la retirer provisoirement, masquez-la plutôt.", confirm: "Supprimer", danger: true, run: async () => { await api("DELETE", `/plans/${p.id}`); reload(); }, done: "Offre supprimée." }); }}>Supprimer</Button>}
        <Button variant="secondary" onClick={() => setEdit(null)}>Annuler</Button><Button loading={busy} disabled={!edit || !edit.label.trim() || edit.price < 100 || (sub ? edit.months < 1 : edit.days < 1)} onClick={save}>Enregistrer</Button></>}>
        {edit && <div className="space-y-4 text-ink">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Libellé"><Input value={edit.label} onChange={(e) => setEdit({ ...edit, label: e.target.value })} placeholder={sub ? "3 mois" : "3 jours"} maxLength={40} /></Field>
            <Field label={sub ? "Durée en mois" : "Durée en jours"}><Input type="number" min={1} value={sub ? edit.months : edit.days} onChange={(e) => setEdit(sub ? { ...edit, months: +e.target.value || 0 } : { ...edit, days: +e.target.value || 0 })} /></Field>
            <Field label="Prix en FCFA"><Input type="number" min={100} step={100} value={edit.price} onChange={(e) => setEdit({ ...edit, price: +e.target.value || 0 })} /></Field>
            <Field label="Ordre d'affichage"><Input type="number" value={edit.position} onChange={(e) => setEdit({ ...edit, position: +e.target.value || 0 })} /></Field>
          </div>
          <Field label="Précision sous le prix" hint="Par exemple : « 4 000 FCFA par mois »."><Input value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} maxLength={80} /></Field>
          <Field label="Étiquette" hint="Par exemple : « Le plus choisi »."><Input value={edit.badge} onChange={(e) => setEdit({ ...edit, badge: e.target.value })} maxLength={30} /></Field>
          <Switch label="Proposée dans l'application" checked={edit.active} onChange={(active) => setEdit({ ...edit, active })} />
        </div>}
      </Modal>
    </>
  );
}
export default function Page() { return <Guard perms={["commerce"]}><Plans /></Guard>; }
