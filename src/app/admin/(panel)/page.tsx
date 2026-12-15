"use client";
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarStar, Flag, SealCheck } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { Bars, TimeChart } from "@/components/charts";
import { Guard, useAdmin } from "@/components/shell";
import { ErrorNote, PageHeader, Panel, PanelHead, Rows, Segmented } from "@/components/ui";
import { useApi } from "@/lib/api";
import { cx, fcfa, num, plural } from "@/lib/format";

const KIND: Record<string, string> = { PREMIUM: "Abonnements Premium", PRO: "Abonnements Pro", BOOST: "Boosts de profil", PRAYER: "Prières mises en avant", FEATURE: "Événements à la une", TICKET: "Billets d'événements" };

function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return <span className="text-[13px] text-faint">Pas de comparaison</span>;
  const d = (now - before) / before, up = d >= 0;
  return <span className={cx("inline-flex items-center gap-0.5 text-[13px] font-semibold", up ? "text-ok" : "text-danger")}>{up ? <ArrowUpRight size={14} weight="bold" /> : <ArrowDownRight size={14} weight="bold" />}{Math.abs(d * 100).toLocaleString("fr-FR", { maximumFractionDigits: 0 })} % <span className="font-normal text-muted">vs période précédente</span></span>;
}
const Stat = ({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) => (
  <div className="px-5 py-4"><p className="text-[13.5px] text-muted">{label}</p><p className="tnum mt-1 font-display text-[28px] leading-none font-semibold text-ink">{value}</p><div className="mt-2 min-h-5">{children}</div></div>
);

function Dashboard() {
  const { admin, can } = useAdmin();
  const [days, setDays] = useState<"7" | "30" | "90" | "365">("30");
  const { data: d, error, reload } = useApi(`/dashboard?days=${days}`);
  const todo = d ? [
    { n: d.todo.certifications, label: "certification", many: "certifications", verb: "à vérifier", href: "/admin/certifications", icon: <SealCheck size={20} />, perm: "certifications" },
    { n: d.todo.reports, label: "signalement", many: "signalements", verb: "à traiter", href: "/admin/signalements", icon: <Flag size={20} />, perm: "moderation" },
    { n: d.todo.events, label: "événement", many: "événements", verb: "à relire", href: "/admin/evenements?status=PENDING", icon: <CalendarStar size={20} />, perm: "events" },
  ].filter((t) => can(t.perm)) : [];

  return (
    <>
      <PageHeader title={`Bonjour ${admin.name.split(" ")[0]}`} description="Ce qui attend l'équipe, puis l'activité de la plateforme.">
        <Segmented label="Période" value={days} onChange={setDays} options={[{ value: "7", label: "7 jours" }, { value: "30", label: "30 jours" }, { value: "90", label: "3 mois" }, { value: "365", label: "12 mois" }]} />
      </PageHeader>
      {error && <ErrorNote message={error} retry={reload} />}
      {!d ? !error && <Panel><Rows n={8} /></Panel> : (
        <div className="space-y-5">
          {todo.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {todo.map((t) => (
                <Link key={t.href} href={t.href} className={cx("group flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 transition-colors", t.n ? "border-brand-200 bg-brand-50 hover:border-brand-400" : "border-line bg-white hover:border-brand-200")}>
                  <span className={cx("grid h-10 w-10 shrink-0 place-items-center rounded-full", t.n ? "bg-brand-600 text-white" : "bg-mist text-faint")}>{t.icon}</span>
                  <span className="min-w-0 flex-1"><span className="block font-display text-[17px] leading-tight font-semibold text-ink">{t.n ? plural(t.n, t.label, t.many) : `Aucun${t.label === "certification" ? "e" : ""} ${t.label}`}</span><span className="text-[13.5px] text-muted">{t.n ? t.verb : "en attente"}</span></span>
                  <ArrowRight size={18} className="shrink-0 text-brand-600 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          )}

          <Panel className="grid divide-line max-sm:divide-y sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
            <Stat label="Membres" value={num(d.members.total)}><span className="text-[13px] text-muted">{num(d.members.online)} en ligne, {num(d.members.certified)} certifiés</span></Stat>
            <Stat label="Nouveaux membres" value={num(d.members.new)}><Delta now={d.members.new} before={d.members.previous} /></Stat>
            <Stat label="Actifs sur 7 jours" value={num(d.members.active7d)}><span className="text-[13px] text-muted">{num(d.members.active24h)} sur les dernières 24 h</span></Stat>
            <Stat label="Encaissements" value={fcfa(d.revenue.total)}><Delta now={d.revenue.total} before={d.revenue.previous} /></Stat>
          </Panel>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel><PanelHead title="Inscriptions par jour" /><div className="px-3 py-4"><TimeChart title="Inscriptions par jour" data={d.series.signups} kind="line" unit={(n) => plural(n, "inscription")} /></div></Panel>
            <Panel><PanelHead title="Encaissements par jour" /><div className="px-3 py-4"><TimeChart title="Encaissements par jour" data={d.series.revenue} kind="bar" unit={fcfa} /></div></Panel>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <Panel>
              <PanelHead title="D'où vient l'argent" description={`${plural(d.revenue.payments, "paiement")} sur la période`} />
              <div className="p-5">
                {d.revenue.byKind.length ? <Bars unit={fcfa} rows={[...d.revenue.byKind].sort((a: any, b: any) => b.amount - a.amount).map((k: any) => ({ label: KIND[k.kind] ?? k.kind, value: k.amount, note: plural(k.count, "paiement") }))} /> : <p className="text-[14px] text-muted">Aucun paiement sur cette période.</p>}
                {d.revenue.ticketVolume > 0 && <p className="mt-4 border-t border-line pt-3 text-[13.5px] text-muted">Sur {fcfa(d.revenue.ticketVolume)} de billets, {fcfa(d.revenue.ticketVolume - d.revenue.ticketFees)} reviennent aux organisateurs et <strong className="font-semibold text-ink">{fcfa(d.revenue.ticketFees)}</strong> de frais de service à CoeurUni.</p>}
              </div>
            </Panel>
            <Panel>
              <PanelHead title="Offres en cours" />
              <dl className="divide-y divide-line/70 px-5 py-1 text-[14px]">
                {[["Premium", d.members.premium, true], ["Organisateurs Pro", d.members.pro], ["Profils boostés", d.members.boosted], ["Comptes à surveiller", d.members.flagged]].map(([l, v, gold]) => (
                  <div key={l as string} className="flex items-center justify-between py-3"><dt className="flex items-center gap-2 text-muted">{gold && <span className="h-2 w-2 rounded-full bg-gold-400" />}{l}</dt><dd className="tnum font-display text-[18px] font-semibold">{num(v as number)}</dd></div>
                ))}
              </dl>
              <div className="border-t border-line px-5 py-3.5 text-[13.5px] text-muted">Sur la période : {plural(d.activity.matches, "match", "matchs")}, {plural(d.activity.friendships ?? 0, "amitié")}, {plural(d.activity.messages, "message")} dans {plural(d.activity.conversations ?? 0, "conversation")}, {plural(d.activity.posts, "publication")}, {plural(d.activity.prayers, "intention")} de prière.</div>
            </Panel>
            <Panel>
              <PanelHead title="Pays des membres" description={d.genders.length ? d.genders.map((g: any) => `${num(g.count)} ${g.gender === "FEMME" ? "femmes" : "hommes"}`).join(", ") : undefined} />
              <div className="p-5">{d.countries.length ? <Bars unit={(n) => plural(n, "membre")} rows={d.countries.map((c: any) => ({ label: c.country, value: c.count }))} /> : <p className="text-[14px] text-muted">Aucun profil pour l'instant.</p>}</div>
              {d.activity.waitlist > 0 && <Link href="/admin/attente" className="block border-t border-line px-5 py-3.5 text-[13.5px] font-semibold text-brand-700 hover:underline">{plural(d.activity.waitlist, "personne")} sur la liste d'attente du site</Link>}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
export default function Page() { return <Guard perms={["stats"]}><Dashboard /></Guard>; }
