"use client";
import { Megaphone, PaperPlaneTilt } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Guard } from "@/components/shell";
import { Badge, Button, Empty, Field, Input, PageHeader, Panel, PanelHead, Select, Switch, Table, Textarea, useFeedback, type Col } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { useSettings } from "@/lib/config";
import { dateTime, num, plural } from "@/lib/format";

const CH: Record<string, string> = { inapp: "Dans l'application", push: "Notification push", email: "E-mail" };
function Broadcasts() {
  const s = useSettings();
  const { ask } = useFeedback();
  const { data, error, loading, reload } = useApi<{ total: number; items: any[] }>("/broadcasts?size=20");
  const [m, setM] = useState({ title: "", body: "", href: "" });
  const [ch, setCh] = useState({ inapp: true, push: true, email: false });
  const [a, setA] = useState({ offer: "all", gender: "", country: "", certified: false });
  const [count, setCount] = useState<number | null>(null);
  const audience = { offer: a.offer, ...(a.gender ? { gender: a.gender } : {}), ...(a.country ? { country: a.country } : {}), ...(a.certified ? { certified: true } : {}) };
  const key = JSON.stringify(audience);
  useEffect(() => { setCount(null); const t = setTimeout(() => api("POST", "/broadcasts/count", { audience: JSON.parse(key) }).then((r) => setCount(r.count)).catch(() => {}), 250); return () => clearTimeout(t); }, [key]);
  const channels = Object.entries(ch).filter(([, v]) => v).map(([k]) => k);
  const ready = m.title.trim().length >= 3 && m.body.trim().length >= 5 && channels.length > 0 && !!count;
  const cols: Col<any>[] = [
    { head: "Message", cell: (b) => <div><p className="font-semibold">{b.title}</p><p className="max-w-[60ch] truncate text-[13px] text-muted">{b.body}</p></div> },
    { head: "Canaux", cell: (b) => <div className="flex flex-wrap gap-1">{b.channels.map((c: string) => <Badge key={c}>{CH[c]}</Badge>)}</div> },
    { head: "Destinataires", align: "right", cell: (b) => num(b.sentCount) },
    { head: "Envoyé le", cell: (b) => <span className="whitespace-nowrap text-muted">{dateTime(b.sentAt)}</span> },
  ];
  return (
    <>
      <PageHeader title="Messages aux membres" description="Annoncez une nouveauté, un événement ou une information importante. Six envois par heure au plus." />
      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <Panel>
          <PanelHead title="Nouveau message" />
          <div className="space-y-4 p-5">
            <Field label="Titre"><Input value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} maxLength={80} placeholder="La veillée de Pâques est ouverte aux inscriptions" /></Field>
            <Field label="Message" hint={`${m.body.length} / 1 500. La notification n'affiche que les 160 premiers caractères.`}><Textarea value={m.body} onChange={(e) => setM({ ...m, body: e.target.value })} maxLength={1500} className="min-h-36" /></Field>
            <Field label="Page ouverte au toucher (facultatif)" hint="Un chemin de l'application, par exemple /evenements ou /premium."><Input value={m.href} onChange={(e) => setM({ ...m, href: e.target.value })} placeholder="/evenements" maxLength={200} /></Field>
            <fieldset className="space-y-2 rounded-xl border border-line p-4"><legend className="px-1 text-[13.5px] font-semibold">Canaux</legend>
              <Switch label="Dans l'application" hint="Apparaît dans les notifications du membre." checked={ch.inapp} onChange={(v) => setCh({ ...ch, inapp: v })} />
              <Switch label="Notification push" hint="S'affiche sur le téléphone, selon les préférences de chacun." checked={ch.push} onChange={(v) => setCh({ ...ch, push: v })} />
              <Switch label="E-mail" hint="À réserver aux annonces importantes." checked={ch.email} onChange={(v) => setCh({ ...ch, email: v })} />
            </fieldset>
          </div>
        </Panel>
        <div className="space-y-5">
          <Panel>
            <PanelHead title="Destinataires" />
            <div className="space-y-4 p-5">
              <Field label="Offre"><Select value={a.offer} onChange={(e) => setA({ ...a, offer: e.target.value })}><option value="all">Tous les membres</option><option value="free">Membres sans Premium</option><option value="premium">Membres Premium</option><option value="pro">Organisateurs Pro</option></Select></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Genre"><Select value={a.gender} onChange={(e) => setA({ ...a, gender: e.target.value })}><option value="">Tous</option><option value="FEMME">Femmes</option><option value="HOMME">Hommes</option></Select></Field>
                <Field label="Pays"><Select value={a.country} onChange={(e) => setA({ ...a, country: e.target.value })}><option value="">Tous</option>{Object.keys(s?.countries ?? {}).map((c) => <option key={c}>{c}</option>)}</Select></Field>
              </div>
              <Switch label="Comptes certifiés seulement" checked={a.certified} onChange={(certified) => setA({ ...a, certified })} />
              <div className="rounded-xl bg-brand-50 px-4 py-3"><p className="tnum font-display text-[26px] leading-none font-semibold text-brand-800">{count === null ? "…" : num(count)}</p><p className="mt-1 text-[13.5px] text-muted">{count === 1 ? "membre recevra" : "membres recevront"} ce message</p></div>
              <Button className="w-full" icon={<PaperPlaneTilt size={17} />} disabled={!ready} onClick={() => ask({ title: `Envoyer à ${plural(count ?? 0, "membre")} ?`, text: <>« {m.title} » part tout de suite par : {channels.map((c) => CH[c].toLowerCase()).join(", ")}. Un message envoyé ne peut pas être rappelé.</>, confirm: "Envoyer maintenant", run: async () => { await api("POST", "/broadcasts", { title: m.title.trim(), body: m.body.trim(), href: m.href.trim(), channels, audience }); setM({ title: "", body: "", href: "" }); reload(); }, done: "Message envoyé." })}>Envoyer le message</Button>
            </div>
          </Panel>
        </div>
      </div>
      <Panel className="mt-5"><PanelHead title="Messages envoyés" /><Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} empty={<Empty icon={<Megaphone size={24} />} title="Aucun message envoyé" />} /></Panel>
    </>
  );
}
export default function Page() { return <Guard perms={["broadcasts"]}><Broadcasts /></Guard>; }
