"use client";
import { Check, UserPlus } from "@phosphor-icons/react";
import { useState } from "react";
import { Guard, useAdmin } from "@/components/shell";
import { Badge, Button, Empty, Field, Input, Modal, PageHeader, Panel, PanelHead, Select, Table, useFeedback, type Col } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { ago } from "@/lib/format";

const PERMS: [string, string][] = [["stats", "Tableau de bord"], ["users.read", "Voir les membres"], ["users.write", "Sanctionner les membres"], ["certifications", "Certifications"], ["moderation", "Signalements et publications"], ["content", "Contenus spirituels"], ["events", "Événements"], ["commerce", "Offres et prix"], ["payments", "Paiements"], ["broadcasts", "Messages aux membres"], ["settings", "Réglages"], ["admins", "Équipe"], ["audit", "Journal"]];

function Team() {
  const { admin: me } = useAdmin();
  const { say, ask } = useFeedback();
  const { data, error, loading, reload } = useApi<{ items: any[]; roles: { role: string; label: string; permissions: string[] }[] }>("/admins");
  const [form, setForm] = useState<{ id?: string; email: string; name: string; role: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!form) return;
    setBusy(true);
    try {
      if (form.id) await api("PATCH", `/admins/${form.id}`, { name: form.name, role: form.role }); else await api("POST", "/admins", form);
      say(form.id ? "Administrateur modifié." : "Invitation envoyée par e-mail, avec un mot de passe provisoire."); setForm(null); reload();
    } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  const cols: Col<any>[] = [
    { head: "Administrateur", cell: (a) => <div><p className="font-semibold">{a.name}{a.id === me.id && <span className="font-normal text-muted"> (vous)</span>}</p><p className="text-[13px] text-muted">{a.email}</p></div> },
    { head: "Rôle", cell: (a) => <Badge tone="brand">{a.roleLabel}</Badge> },
    { head: "État", cell: (a) => a.active ? <Badge tone="ok">Actif</Badge> : <Badge>Désactivé</Badge> },
    { head: "Dernière connexion", cell: (a) => <span className="text-muted">{ago(a.lastLoginAt)}</span> },
    { head: "", align: "right", cell: (a) => (
      <div className="flex justify-end gap-1">
        <Button size="sm" variant="ghost" onClick={() => setForm({ id: a.id, email: a.email, name: a.name, role: a.role })}>Modifier</Button>
        <Button size="sm" variant="ghost" onClick={() => ask({ title: `Envoyer un nouveau mot de passe à ${a.name} ?`, text: "Un mot de passe provisoire part par e-mail et toutes ses sessions sont fermées.", confirm: "Envoyer", run: async () => { await api("PATCH", `/admins/${a.id}`, { resetPassword: true }); }, done: "Nouveau mot de passe envoyé." })}>Réinitialiser</Button>
        {a.id !== me.id && <Button size="sm" variant={a.active ? "dangerSoft" : "ghost"} onClick={() => ask({ title: a.active ? `Désactiver ${a.name} ?` : `Réactiver ${a.name} ?`, text: a.active ? "Il est déconnecté tout de suite et ne peut plus entrer dans le back-office." : undefined, confirm: a.active ? "Désactiver" : "Réactiver", danger: a.active, run: async () => { await api("PATCH", `/admins/${a.id}`, { active: !a.active }); reload(); }, done: a.active ? "Accès désactivé." : "Accès réactivé." })}>{a.active ? "Désactiver" : "Réactiver"}</Button>}
      </div>) },
  ];
  return (
    <>
      <PageHeader title="Équipe" description="Chaque personne a son propre compte et n'accède qu'à ce que son rôle autorise."><Button icon={<UserPlus size={17} />} onClick={() => setForm({ email: "", name: "", role: "MODERATEUR" })}>Inviter un administrateur</Button></PageHeader>
      <Panel><Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} empty={<Empty title="Aucun administrateur" />} /></Panel>
      {data && (
        <Panel className="mt-5">
          <PanelHead title="Ce que chaque rôle peut faire" />
          <div className="scroll-thin overflow-x-auto">
            <table className="w-full min-w-[720px] text-[13.5px]">
              <thead><tr className="border-b border-line"><th className="px-5 py-2.5 text-left font-semibold text-muted">Accès</th>{data.roles.map((r) => <th key={r.role} className="px-2 py-2.5 text-center font-semibold">{r.label}</th>)}</tr></thead>
              <tbody>{PERMS.map(([p, label]) => <tr key={p} className="border-b border-line/70 last:border-0"><th scope="row" className="px-5 py-2 text-left font-medium">{label}</th>{data.roles.map((r) => <td key={r.role} className="px-2 py-2 text-center">{r.permissions.includes(p) ? <Check size={16} weight="bold" className="mx-auto text-brand-600" aria-label="Oui" /> : <span className="text-[#d6cfe3]" aria-label="Non">·</span>}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </Panel>
      )}
      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "Modifier l'administrateur" : "Inviter un administrateur"} footer={<><Button variant="secondary" onClick={() => setForm(null)}>Annuler</Button><Button loading={busy} disabled={!form || form.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(form.email)} onClick={save}>{form?.id ? "Enregistrer" : "Envoyer l'invitation"}</Button></>}>
        {form && <div className="space-y-4 text-ink">
          <Field label="Nom"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={60} /></Field>
          <Field label="Adresse e-mail" hint={form.id ? undefined : "Il y recevra son mot de passe provisoire, puis un code à chaque connexion."}><Input type="email" disabled={!!form.id} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="Rôle"><Select value={form.role} disabled={form.id === me.id} onChange={(e) => setForm({ ...form, role: e.target.value })}>{data?.roles.map((r) => <option key={r.role} value={r.role}>{r.label}</option>)}</Select></Field>
        </div>}
      </Modal>
    </>
  );
}
export default function Page() { return <Guard perms={["admins"]}><Team /></Guard>; }
