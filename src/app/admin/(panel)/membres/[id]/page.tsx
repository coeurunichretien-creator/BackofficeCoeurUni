"use client";
import { ArrowLeft, Gift, Prohibit, Trash } from "@phosphor-icons/react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Certified, ConvLink, Flagged, PAY_KIND, PAY_STATUS, Premium, TARGET, UserStatus, motivationLabels } from "@/components/labels";
import { Guard, useAdmin } from "@/components/shell";
import { Avatar, Badge, Button, ErrorNote, Field, Info, Input, Modal, Panel, PanelHead, Rows, Select, Switch, useFeedback } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { useSettings } from "@/lib/config";
import { ago, dateTime, day, fcfa, num } from "@/lib/format";

function Member() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { can } = useAdmin();
  const { ask, say } = useFeedback();
  const { data: u, error, reload } = useApi(`/users/${id}`);
  const { data: convs } = useApi(`/users/${id}/conversations`);
  const [gift, setGift] = useState<{ offer: string; days: string; reason: string } | null>(null);
  const [suspend, setSuspend] = useState<{ days: string; reason: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const write = can("users.write");
  const labels = motivationLabels(useSettings());
  const act = async (fn: () => Promise<unknown>, done: string) => { setBusy(true); try { await fn(); say(done); await reload(); return true; } catch (e) { say((e as Error).message, "danger"); return false; } finally { setBusy(false); } };

  if (error) return <ErrorNote message={error} retry={reload} />;
  if (!u) return <Panel><Rows n={8} /></Panel>;
  const p = u.profile;
  const offers = [["premium", "Premium", u.premium, u.premiumUntil], ["pro", "CoeurUni Pro", u.pro, u.proUntil], ["boost", "Boost", u.boosted, u.boostUntil]] as const;

  return (
    <>
      <Link href="/admin/membres" className="mb-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-brand-700 hover:underline"><ArrowLeft size={15} />Tous les membres</Link>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={u.name} url={p?.photoUrl} size={68} />
          <div>
            <h1 className="font-display text-[26px] leading-tight font-semibold">{u.name}{u.age ? <span className="font-normal text-muted">, {u.age} ans</span> : null}</h1>
            <p className="text-muted">{u.email}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5"><UserStatus status={u.status} />{u.certification === "CERTIFIED" && <Certified />}{u.premium && <Premium />}{u.pro && <Badge tone="brand">Pro</Badge>}{p && !u.dating && <Badge>Hors rencontres</Badge>}{u.flagged && <Flagged />}</div>
          </div>
        </div>
        {write && u.status !== "DELETED" && (
          <div className="flex flex-wrap gap-2">
            {can("users.write", "commerce") && <Button variant="secondary" icon={<Gift size={16} />} onClick={() => setGift({ offer: "premium", days: "30", reason: "" })}>Offrir</Button>}
            {u.status === "ACTIVE" ? <Button variant="secondary" icon={<Prohibit size={16} />} onClick={() => setSuspend({ days: "7", reason: "" })}>Suspendre</Button> : <Button variant="secondary" loading={busy} onClick={() => act(() => api("POST", `/users/${id}/restore`), "Compte réactivé. Le membre est prévenu par e-mail.")}>Réactiver</Button>}
            <Button variant="dangerSoft" icon={<Trash size={16} />} onClick={() => ask({ title: `Supprimer le compte de ${u.name} ?`, text: "Son profil, ses photos, ses messages et ses publications sont effacés. Les paiements sont conservés pour la comptabilité. Cette action est définitive.", confirm: "Supprimer le compte", danger: true, run: async () => { await api("DELETE", `/users/${id}`); router.push("/admin/membres"); }, done: "Compte supprimé." })}>Supprimer</Button>
          </div>
        )}
      </div>
      {u.status !== "ACTIVE" && u.statusReason && <p className="mb-5 rounded-xl border border-warn/30 bg-warn-50 px-4 py-3 text-[14px] text-warn"><strong>Motif :</strong> {u.statusReason}{u.suspendedUntil ? `, jusqu'au ${day(u.suspendedUntil)}` : ""}</p>}
      {u.flagged && <p className="mb-5 rounded-xl border border-warn/30 bg-warn-50 px-4 py-3 text-[14px] text-warn"><strong>À surveiller :</strong> {u.flagReason}{u.sameDevice.length > 0 && <> Autres comptes sur le même appareil : {u.sameDevice.map((s: any, i: number) => <span key={s.id}>{i > 0 && ", "}<Link className="font-semibold underline" href={`/admin/membres/${s.id}`}>{s.email}</Link></span>)}.</>}</p>}

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Panel>
            <PanelHead title="Profil" />
            {p?.coverUrl && (
              <div className="relative border-b border-line">
                <img src={p.coverUrl} alt={`Photo de couverture de ${u.name}`} className="aspect-[16/5] w-full object-cover" />
                {write && u.status !== "DELETED" && <Button size="sm" variant="dangerSoft" className="absolute right-3 bottom-3" icon={<Trash size={14} />} onClick={() => ask({ title: "Retirer la photo de couverture ?", text: "À faire si la photo est inappropriée. L'image est supprimée et le membre est prévenu par une notification ; il peut en choisir une autre.", confirm: "Retirer la photo", danger: true, run: async () => { await api("PATCH", `/users/${id}`, { removeCover: true }); await reload(); }, done: "Photo de couverture retirée." })}>Retirer la couverture</Button>}
              </div>
            )}
            {p ? (
              <div className="grid gap-x-8 px-5 py-2 sm:grid-cols-2">
                <dl><Info label="Genre">{p.gender === "FEMME" ? "Femme" : "Homme"}</Info><Info label="Né(e) le">{day(p.birthDate)}</Info><Info label="Lieu">{p.city}, {p.country}</Info><Info label="Métier">{p.job || "—"}</Info></dl>
                <dl><Info label="Confession">{p.confession}</Info><Info label="Pratique">{p.practice}</Info><Info label="Église ou paroisse">{p.church || "—"}</Info><Info label="Rattachement">{p.network || "—"}</Info><Info label="Projet de couple">{p.intent || "—"}</Info></dl>
                <div className="flex flex-wrap items-center gap-1.5 border-t border-line py-3 sm:col-span-2"><span className="mr-1 text-[13.5px] text-muted">Motivations</span>{(p.motivations ?? []).map((m: string) => <Badge key={m} tone={m === "mariage" ? "brand" : "neutral"}>{labels[m] ?? m}</Badge>)}{!(p.motivations ?? []).length && <span className="text-[14px] text-faint">Aucune</span>}{!u.dating && <span className="basis-full text-[13px] text-muted">Sans la motivation « mariage », ce membre n'apparaît pas dans les rencontres : il ne peut ni liker ni être liké.</span>}</div>
                {!p.coverUrl && <p className="border-t border-line py-3 text-[13.5px] text-faint sm:col-span-2">Pas de photo de couverture.</p>}
                {p.bio && <p className="border-t border-line py-3 text-[14px] text-muted sm:col-span-2">{p.bio}</p>}
              </div>
            ) : <p className="px-5 py-6 text-[14px] text-muted">Ce membre n'a pas encore créé son profil.</p>}
          </Panel>
          <Panel>
            <PanelHead title="Paiements" description="Les 20 derniers." />
            {u.payments.length ? (
              <ul className="divide-y divide-line/70">{u.payments.map((x: any) => (
                <li key={x.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[14px]"><span className="min-w-0"><span className="block truncate font-medium">{x.label || PAY_KIND[x.kind]}</span><span className="text-[13px] text-muted">{dateTime(x.createdAt)}, {x.method}</span></span><span className="flex shrink-0 items-center gap-3"><Badge tone={PAY_STATUS[x.status].tone}>{PAY_STATUS[x.status].label}</Badge><span className="tnum w-24 text-right font-semibold">{fcfa(x.amount)}</span></span></li>
              ))}</ul>
            ) : <p className="px-5 py-6 text-[14px] text-muted">Aucun paiement.</p>}
          </Panel>
          <Panel>
            <PanelHead title="Conversations" description="Avec qui ce membre échange, entre Matchs ou entre amis. Le contenu des messages n'est lisible qu'autour d'un message signalé." />
            {!convs ? <Rows n={3} /> : convs.items.length ? (
              <ul className="divide-y divide-line/70">{convs.items.map((c: any) => (
                <li key={c.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[14px]"><span className="min-w-0">{c.with ? <Link href={`/admin/membres/${c.with.id}`} className="block truncate font-medium hover:underline">{c.with.name}</Link> : <span className="block font-medium text-faint">Compte supprimé</span>}<span className="text-[13px] text-muted">{num(c.messages)} message{c.messages > 1 ? "s" : ""}{c.lastMessageAt ? `, dernier ${ago(c.lastMessageAt)}` : ""}{c.closedAt ? `, fermée le ${day(c.closedAt)}` : ""}</span></span><ConvLink link={c.link} /></li>
              ))}</ul>
            ) : <p className="px-5 py-6 text-[14px] text-muted">Aucune conversation.</p>}
          </Panel>
          <Panel>
            <PanelHead title="Signalements reçus" description={`Ce membre a lui-même fait ${num(u.counts.reportsMade)} signalement${u.counts.reportsMade > 1 ? "s" : ""}.`} />
            {u.reportsAgainst.length ? (
              <ul className="divide-y divide-line/70">{u.reportsAgainst.map((r: any) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3 text-[14px]"><span><span className="font-medium">{r.reason.replace("[démo] ", "")}</span><span className="block text-[13px] text-muted">{TARGET[r.targetType]}, {ago(r.createdAt)}</span></span><Badge tone={r.status === "OPEN" ? "warn" : "neutral"}>{r.status === "OPEN" ? "À traiter" : r.status === "RESOLVED" ? "Sanctionné" : "Sans suite"}</Badge></li>
              ))}</ul>
            ) : <p className="px-5 py-6 text-[14px] text-muted">Aucun signalement contre ce membre.</p>}
          </Panel>
        </div>
        <div className="space-y-5">
          <Panel>
            <PanelHead title="Offres" />
            <dl className="px-5 py-2">
              {offers.map(([key, label, on, until]) => (
                <Info key={key} label={label}>{on ? <span className="flex items-center justify-end gap-2">jusqu'au {day(until)}{can("users.write", "commerce") && <button className="text-[13px] font-semibold text-danger hover:underline" onClick={() => ask({ title: `Retirer ${label} ?`, text: "Les avantages s'arrêtent tout de suite. Aucun remboursement n'est déclenché.", confirm: "Retirer", danger: true, run: async () => { await api("POST", `/users/${id}/revoke`, { offer: key }); await reload(); }, done: "Offre retirée." })}>Retirer</button>}</span> : <span className="font-normal text-faint">Non</span>}</Info>
              ))}
            </dl>
          </Panel>
          <Panel>
            <PanelHead title="Compte" />
            <dl className="px-5 py-2">
              <Info label="Inscription">{day(u.createdAt)}</Info><Info label="Dernière visite">{ago(u.lastSeenAt)}</Info><Info label="Connexion">{u.provider === "EMAIL" ? "E-mail" : u.provider === "GOOGLE" ? "Google" : "Apple"}</Info><Info label="Langue">{u.lang === "en" ? "Anglais" : "Français"}</Info><Info label="Code de parrainage">{u.referralCode}</Info><Info label="Filleuls validés">{num(u.counts.referrals)}</Info>
              {u.referredBy && <Info label="Parrainé par"><Link className="text-brand-700 underline" href={`/admin/membres/${u.referredBy.id}`}>{u.referredBy.name}</Link></Info>}
            </dl>
            {write && u.status !== "DELETED" && (
              <div className="space-y-2 border-t border-line px-5 py-3">
                <Switch label="E-mail confirmé" checked={!!u.emailVerifiedAt} disabled={busy} onChange={(v) => act(() => api("PATCH", `/users/${id}`, { emailVerified: v }), "Compte mis à jour.")} />
                <Switch label="Compte à surveiller" hint="Signale ce compte à toute l'équipe." checked={u.flagged} disabled={busy} onChange={(v) => act(() => api("PATCH", `/users/${id}`, { flagged: v }), "Compte mis à jour.")} />
                <Switch label="Compte certifié" hint="À n'utiliser que pour corriger une erreur." checked={u.certification === "CERTIFIED"} disabled={busy} onChange={(v) => act(() => api("PATCH", `/users/${id}`, { certification: v ? "CERTIFIED" : "NONE" }), "Certification mise à jour.")} />
              </div>
            )}
          </Panel>
          <Panel>
            <PanelHead title="Activité" />
            <dl className="px-5 py-2">{[["Matchs", u.counts.matches], ["Conversations ouvertes", u.counts.conversations], ["Likes envoyés", u.counts.likesSent], ["Likes reçus", u.counts.likesReceived], ["Amis", u.counts.friends], ["Publications", u.counts.posts], ["Intentions de prière", u.counts.prayers], ["Événements proposés", u.counts.events]].map(([l, v]) => <Info key={l as string} label={l as string}><span className="tnum">{num(v as number)}</span></Info>)}</dl>
            <Link href={`/admin/publications?auteur=${id}`} className="block border-t border-line px-5 py-3 text-[14px] font-semibold text-brand-700 hover:underline">Voir ses publications</Link>
          </Panel>
        </div>
      </div>

      <Modal open={!!gift} onClose={() => setGift(null)} title={`Offrir à ${u.name}`} footer={<><Button variant="secondary" onClick={() => setGift(null)}>Annuler</Button><Button loading={busy} disabled={!gift || !(+gift.days > 0)} onClick={async () => { if (await act(() => api("POST", `/users/${id}/grant`, { offer: gift!.offer, days: +gift!.days, reason: gift!.reason }), "Cadeau envoyé. Le membre reçoit une notification.")) setGift(null); }}>Offrir</Button></>}>
        {gift && <div className="space-y-4 text-ink">
          <Field label="Offre"><Select value={gift.offer} onChange={(e) => setGift({ ...gift, offer: e.target.value })}><option value="premium">Premium</option><option value="pro">CoeurUni Pro</option><option value="boost">Boost</option></Select></Field>
          <Field label="Durée en jours" hint="S'ajoute à l'offre en cours s'il y en a une."><Input type="number" min={1} max={730} value={gift.days} onChange={(e) => setGift({ ...gift, days: e.target.value })} /></Field>
          <Field label="Raison (visible dans le journal)"><Input value={gift.reason} onChange={(e) => setGift({ ...gift, reason: e.target.value })} placeholder="Geste commercial, jeu-concours…" maxLength={200} /></Field>
        </div>}
      </Modal>
      <Modal open={!!suspend} onClose={() => setSuspend(null)} title={`Suspendre ${u.name}`} footer={<><Button variant="secondary" onClick={() => setSuspend(null)}>Annuler</Button><Button variant="danger" loading={busy} disabled={!suspend || suspend.reason.trim().length < 5} onClick={async () => { if (await act(() => api("POST", `/users/${id}/suspend`, { days: suspend!.days === "0" ? null : +suspend!.days, reason: suspend!.reason.trim() }), "Compte suspendu. Le membre est prévenu par e-mail.")) setSuspend(null); }}>{suspend?.days === "0" ? "Fermer le compte" : "Suspendre"}</Button></>}>
        {suspend && <div className="space-y-4 text-ink">
          <p className="text-muted">Le membre est déconnecté et reçoit un e-mail avec le motif.</p>
          <Field label="Durée"><Select value={suspend.days} onChange={(e) => setSuspend({ ...suspend, days: e.target.value })}><option value="3">3 jours</option><option value="7">7 jours</option><option value="30">30 jours</option><option value="90">90 jours</option><option value="0">Définitivement (fermeture du compte)</option></Select></Field>
          <Field label="Motif envoyé au membre"><Input value={suspend.reason} onChange={(e) => setSuspend({ ...suspend, reason: e.target.value })} maxLength={300} placeholder="Propos déplacés envers un autre membre" /></Field>
        </div>}
      </Modal>
    </>
  );
}
export default function Page() { return <Guard perms={["users.read"]}><Member /></Guard>; }
