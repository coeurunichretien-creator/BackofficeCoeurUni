"use client";
import { useState } from "react";
import { useAdmin } from "@/components/shell";
import { Button, Field, Info, Input, PageHeader, Panel, PanelHead, useFeedback } from "@/components/ui";
import { session } from "@/lib/api";

export default function Account() {
  const { admin } = useAdmin();
  const { say } = useFeedback();
  const [f, setF] = useState({ current: "", next: "", again: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(null);
    try { await session("password", { current: f.current, next: f.next }); say("Mot de passe changé. Vos autres sessions sont fermées."); setTimeout(() => location.assign("/admin"), 900); }
    catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  };
  return (
    <>
      <PageHeader title="Mon compte" />
      <div className="grid max-w-4xl gap-5 lg:grid-cols-2">
        <Panel><PanelHead title="Profil" /><dl className="px-5 py-2"><Info label="Nom">{admin.name}</Info><Info label="Adresse e-mail">{admin.email}</Info><Info label="Rôle">{admin.roleLabel}</Info></dl><p className="border-t border-line px-5 py-3 text-[13.5px] text-muted">Pour changer de nom ou de rôle, adressez-vous à un super administrateur.</p></Panel>
        <Panel>
          <PanelHead title="Changer de mot de passe" description="10 caractères au moins, avec des lettres et des chiffres." />
          <form onSubmit={submit} className="space-y-4 p-5">
            <Field label="Mot de passe actuel"><Input type="password" autoComplete="current-password" value={f.current} onChange={(e) => setF({ ...f, current: e.target.value })} /></Field>
            <Field label="Nouveau mot de passe"><Input type="password" autoComplete="new-password" value={f.next} onChange={(e) => setF({ ...f, next: e.target.value })} /></Field>
            <Field label="Confirmez le nouveau mot de passe" error={f.again && f.again !== f.next ? "Les deux mots de passe sont différents." : null}><Input type="password" autoComplete="new-password" value={f.again} onChange={(e) => setF({ ...f, again: e.target.value })} /></Field>
            {error && <p role="alert" className="rounded-[10px] bg-danger-50 px-3 py-2.5 text-[14px] font-medium text-danger">{error}</p>}
            <Button type="submit" loading={busy} disabled={!f.current || f.next.length < 10 || f.next !== f.again}>Changer le mot de passe</Button>
          </form>
        </Panel>
      </div>
    </>
  );
}
