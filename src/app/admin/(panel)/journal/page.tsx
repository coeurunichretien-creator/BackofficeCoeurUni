"use client";
import { ClipboardText } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { Guard, useAdmin } from "@/components/shell";
import { Badge, Drawer, Empty, PageHeader, Pager, Panel, Search, Segmented, Table, type Col } from "@/components/ui";
import { qs, useApi } from "@/lib/api";
import { dateTime } from "@/lib/format";

const ACTIONS: Record<string, string> = { connexion: "Connexion", "connexion.echec": "Échec de connexion", "mot_de_passe.change": "Mot de passe changé", membre: "Membre", certification: "Certification", signalement: "Signalement", contenu: "Contenu", pensee: "Pensée du jour", fiche: "Fiche", quiz: "Quiz", video: "Vidéo", evenement: "Événement", offre: "Offre", paiement: "Paiement", reglage: "Réglage", message: "Message", admin: "Équipe" };
const VERBS: Record<string, string> = { creer: "création", modifier: "modification", supprimer: "suppression", suspendre: "suspension", fermer: "fermeture du compte", reactiver: "réactivation", corriger: "correction", offrir: "offre accordée", retirer_offre: "offre retirée", consulter: "documents consultés", valider: "validation", refuser: "refus", dismiss: "sans suite", remove: "contenu retiré", suspend: "suspension", ban: "fermeture du compte", lire_messages: "messages lus", statut: "changement d'état", enregistrer: "enregistrement", import: "import en lot", copier_annee: "année reprise", vider: "période vidée", publier: "publication", a_la_une: "mise à la une", annuler: "annulation", confirmer: "confirmation manuelle", echouer: "échec manuel", rembourser: "remboursement", envoyer: "envoi", inviter: "invitation" };
const nice = (a: string) => { if (ACTIONS[a]) return ACTIONS[a]; const [k, v] = a.split("."); return `${ACTIONS[k] ?? k} : ${VERBS[v] ?? v}`; };

function Journal() {
  const { can } = useAdmin();
  const tabs = [...(can("audit") ? [{ value: "audit", label: "Actions de l'équipe" }, { value: "emails", label: "E-mails envoyés" }] : []), ...(can("stats", "broadcasts") ? [{ value: "attente", label: "Liste d'attente du site" }] : [])];
  const [tab, setTab] = useState(tabs[0]?.value ?? "audit");
  useEffect(() => { const t = new URLSearchParams(location.search).get("onglet"); if (t && tabs.some((x) => x.value === t)) setTab(t); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const path = tab === "audit" ? "/audit" : tab === "emails" ? "/emails" : "/waitlist";
  const { data, error, loading, reload } = useApi<{ total: number; items: any[] }>(`${path}${qs({ q, page, size: 50 })}`);
  const [open, setOpen] = useState<any>(null);
  const cols: Col<any>[] = tab === "audit" ? [
    { head: "Date", cell: (a) => <span className="whitespace-nowrap text-muted">{dateTime(a.createdAt)}</span> },
    { head: "Par", cell: (a) => <span className="font-medium">{a.admin?.name ?? "Compte supprimé"}</span> },
    { head: "Action", cell: (a) => <Badge tone={a.action === "connexion.echec" ? "danger" : a.action.startsWith("connexion") ? "neutral" : "brand"}>{nice(a.action)}</Badge> },
    { head: "Cible", cell: (a) => <span className="font-mono text-[12.5px] text-muted">{a.targetId || "—"}</span> },
    { head: "Adresse IP", cell: (a) => <span className="tnum text-[13px] text-muted">{a.ip ?? "—"}</span> },
  ] : tab === "emails" ? [
    { head: "Date", cell: (e) => <span className="whitespace-nowrap text-muted">{dateTime(e.createdAt)}</span> },
    { head: "Destinataire", cell: (e) => e.to },
    { head: "Objet", cell: (e) => <span className="text-muted">{e.subject}</span> },
    { head: "État", cell: (e) => <Badge tone={e.status === "sent" ? "ok" : e.status === "failed" ? "danger" : "warn"}>{e.status === "sent" ? "Envoyé" : e.status === "failed" ? "Échec" : "Non envoyé (Resend non configuré)"}</Badge> },
  ] : [
    { head: "Adresse e-mail", cell: (w) => <span className="font-medium">{w.email}</span> },
    { head: "Téléphone", cell: (w) => w.platform === "android" ? "Android" : w.platform === "ios" ? "iPhone" : <span className="text-faint">Non précisé</span> },
    { head: "Inscrit le", cell: (w) => <span className="text-muted">{dateTime(w.createdAt)}</span> },
  ];
  return (
    <>
      <PageHeader title="Journal" description="La trace de ce qui se passe : actions sensibles de l'équipe, e-mails partis, inscrits en attente de la sortie des applications.">
        <Segmented label="Journal" value={tab} onChange={(t) => { setTab(t); setPage(1); setQ(""); }} options={tabs} />
      </PageHeader>
      <Panel>
        <div className="border-b border-line p-4"><Search value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder={tab === "audit" ? "Action ou identifiant" : "Adresse e-mail"} /></div>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={tab === "audit" ? setOpen : undefined} empty={<Empty icon={<ClipboardText size={24} />} title="Rien à afficher" />} />
        {data && <Pager page={page} size={50} total={data.total} onPage={setPage} />}
      </Panel>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open ? nice(open.action) : ""} subtitle={open && `${open.admin?.name ?? "Compte supprimé"}, ${dateTime(open.createdAt)}`}>
        {open && <><p className="mb-2 text-[13.5px] text-muted">Détail enregistré</p><pre className="scroll-thin overflow-x-auto rounded-xl bg-mist p-4 text-[12.5px] leading-relaxed whitespace-pre-wrap">{JSON.stringify({ cible: open.targetType ? `${open.targetType} ${open.targetId}` : undefined, ...(open.meta ?? {}) }, null, 2)}</pre></>}
      </Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["audit", "stats", "broadcasts"]}><Journal /></Guard>; }
