"use client";
import { ArrowCounterClockwise, Plus, Trash } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { Guard, useAdmin } from "@/components/shell";
import { Button, ErrorNote, Field, IconButton, Input, PageHeader, Panel, PanelHead, Rows, Switch, Textarea, useFeedback } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { cx } from "@/lib/format";

type F = { path: string; label: string; hint?: string; type?: "number" | "percent" | "bool" | "text" | "long" | "lines"; unit?: string };
type Section = { key: string; title: string; text: string; perm: "settings" | "commerce"; groups: { title?: string; fields?: F[]; special?: "reactions" | "payments" | "countries" }[] };
const SECTIONS: Section[] = [
  { key: "stores", title: "Téléchargement", perm: "settings", text: "Les boutons de téléchargement du site apparaissent dès que vous activez une application.", groups: [
    { title: "Android", fields: [{ path: "androidAvailable", label: "Application Android disponible", type: "bool" }, { path: "androidUrl", label: "Lien Google Play", type: "text" }] },
    { title: "iPhone", fields: [{ path: "iosAvailable", label: "Application iPhone disponible", type: "bool" }, { path: "iosUrl", label: "Lien App Store", type: "text" }] } ] },
  { key: "site", title: "Site public", perm: "settings", text: "Textes et liens de la page d'accueil.", groups: [{ fields: [{ path: "heroTitle", label: "Titre principal", type: "long" }, { path: "heroText", label: "Texte d'introduction", type: "long" }, { path: "contactEmail", label: "E-mail de contact" }, { path: "instagram", label: "Lien Instagram" }, { path: "facebook", label: "Lien Facebook" }, { path: "tiktok", label: "Lien TikTok" }, { path: "whatsapp", label: "Lien WhatsApp" }] }] },
  { key: "app", title: "Application", perm: "settings", text: "Maintenance, version minimale et liens légaux.", groups: [{ fields: [{ path: "maintenance", label: "Application en maintenance", hint: "Les membres voient votre message à la place de l'application.", type: "bool" }, { path: "maintenanceMessage", label: "Message de maintenance", type: "long" }, { path: "minVersion", label: "Version minimale acceptée", hint: "En dessous, l'application demande une mise à jour." }, { path: "supportEmail", label: "E-mail du support" }, { path: "cguUrl", label: "Lien des conditions d'utilisation" }, { path: "privacyUrl", label: "Lien de la politique de confidentialité" }] }] },
  { key: "fees", title: "Frais de service", perm: "commerce", text: "Ce que CoeurUni prélève sur les billets, payé par l'acheteur en plus du prix.", groups: [{ fields: [{ path: "serviceRate", label: "Frais de service sur chaque billet", type: "percent", hint: "30 % au plus." }, { path: "serviceMin", label: "Minimum par billet", unit: "FCFA" }, { path: "proFeatureDiscount", label: "Réduction Pro sur la mise à la une", type: "percent" }] }] },
  { key: "quotas", title: "Quotas", perm: "settings", text: "Ce que chaque membre peut faire, vérifié par le serveur.", groups: [
    { title: "Compte gratuit", fields: [{ path: "freeLikesPerDay", label: "Likes par jour" }, { path: "prayerFree.ecrit", label: "Intentions de prière écrites par mois" }, { path: "prayerFree.audio", label: "Intentions de prière audio par mois" }, { path: "freeEventsPerMonth", label: "Événements proposés par mois sans Pro" }] },
    { title: "Premium", fields: [{ path: "prayerPremium.ecrit", label: "Intentions écrites par mois" }, { path: "prayerPremium.audio", label: "Intentions audio par mois" }] },
    { title: "Limites contre les abus", fields: [{ path: "messagesPerMinute", label: "Messages par minute" }, { path: "postsPerDay", label: "Publications par jour" }, { path: "storiesPerDay", label: "Stories par jour" }, { path: "commentsPerHour", label: "Commentaires par heure" }, { path: "friendRequestsPerDay", label: "Demandes d'ami par jour" }, { path: "storyHours", label: "Durée de vie d'une story", unit: "heures" }, { path: "maxTicketsPerOrder", label: "Billets par commande" }] } ] },
  { key: "premiumPerks", title: "Avantages Premium", perm: "commerce", text: "Ce que débloque l'abonnement Premium.", groups: [{ fields: [{ path: "seeLikes", label: "Voir qui m'a liké", type: "bool" }, { path: "unlimitedLikes", label: "Likes illimités", type: "bool" }, { path: "advancedFilters", label: "Filtres avancés", type: "bool" }, { path: "morePrayers", label: "Plus d'intentions de prière", type: "bool" }] }] },
  { key: "proPerks", title: "Avantages Pro", perm: "commerce", text: "Ce que débloque CoeurUni Pro pour les organisateurs.", groups: [{ fields: [{ path: "unlimitedEvents", label: "Événements illimités", type: "bool" }, { path: "dashboard", label: "Tableau de bord des ventes", type: "bool" }, { path: "checkIn", label: "Validation des billets à l'entrée", type: "bool" }, { path: "featureDiscount", label: "Réduction sur la mise à la une", type: "bool" }] }] },
  { key: "referral", title: "Parrainage", perm: "commerce", text: "La récompense d'un membre qui fait venir ses proches.", groups: [{ fields: [{ path: "goal", label: "Filleuls à réunir" }, { path: "premiumDays", label: "Récompense : jours de Premium", unit: "jours" }, { path: "boostDays", label: "Ou : jours de Boost", unit: "jours" }] }] },
  { key: "moderation", title: "Modération automatique", perm: "settings", text: "Les sanctions automatiques restent toujours révisables par un modérateur.", groups: [{ fields: [{ path: "autoHideAfterReports", label: "Masquer un contenu après", unit: "signalements" }, { path: "autoSuspendAfterReports", label: "Suspendre un membre après", unit: "signalements" }, { path: "autoSuspendDays", label: "Durée de la suspension automatique", unit: "jours" }, { path: "maxAccountsPerDevice", label: "Comptes par appareil avant alerte" }, { path: "maxSignupsPerIpPerDay", label: "Inscriptions par adresse IP et par jour avant alerte" }] }] },
  { key: "limits", title: "Tailles et longueurs", perm: "settings", text: "Longueur des textes, durée des audios, poids des images.", groups: [
    { title: "Textes, en caractères", fields: [{ path: "text.message", label: "Message privé" }, { path: "text.post", label: "Publication" }, { path: "text.temoignage", label: "Témoignage" }, { path: "text.comment", label: "Commentaire" }, { path: "text.prayer", label: "Intention de prière" }, { path: "text.storyCaption", label: "Légende de story" }, { path: "text.bio", label: "Présentation du profil" }, { path: "text.name", label: "Prénom et nom" }, { path: "text.job", label: "Métier" }, { path: "text.church", label: "Église" }, { path: "text.eventTitle", label: "Titre d'événement" }, { path: "text.eventPlace", label: "Lieu d'événement" }, { path: "text.eventAbout", label: "Description d'événement" }, { path: "text.tierName", label: "Nom d'un billet" }] },
    { title: "Audio et images", fields: [{ path: "audio.postSec", label: "Audio d'une publication", unit: "secondes" }, { path: "audio.prayerSec", label: "Audio d'une prière", unit: "secondes" }, { path: "audio.maxMb", label: "Poids d'un audio", unit: "Mo" }, { path: "image.maxMb", label: "Poids d'une image", unit: "Mo" }, { path: "image.minProfileSide", label: "Côté minimal d'une photo de profil", unit: "pixels" }] } ] },
  { key: "lists", title: "Listes de choix", perm: "settings", text: "Les choix proposés dans l'application. Un élément par ligne, dans l'ordre d'affichage.", groups: [
    { title: "Profil", fields: [{ path: "confessions", label: "Confessions", type: "lines" }, { path: "practices", label: "Pratique religieuse", type: "lines" }, { path: "intents", label: "Ce que le membre recherche", type: "lines" }, { path: "timelines", label: "Échéance du projet", type: "lines" }, { path: "expectations", label: "Attentes", type: "lines" }, { path: "interests", label: "Centres d'intérêt", type: "lines" }] },
    { title: "Contenus", fields: [{ path: "eventCategories", label: "Catégories d'événements", type: "lines" }, { path: "videoCategories", label: "Catégories de vidéos", type: "lines" }, { path: "quizLevels", label: "Niveaux de quiz", type: "lines" }, { path: "reportReasons", label: "Motifs de signalement", type: "lines" }] },
    { title: "Réactions aux publications", special: "reactions" }, { title: "Moyens de paiement", special: "payments" } ] },
  { key: "countries", title: "Pays et villes", perm: "settings", text: "Les pays ouverts à l'inscription et leurs villes.", groups: [{ special: "countries" }] },
];

const get = (o: any, path: string) => path.split(".").reduce((x, k) => x?.[k], o);
const set = (o: any, path: string, v: unknown): any => { const [k, ...rest] = path.split("."); return { ...o, [k]: rest.length ? set(o?.[k] ?? {}, rest.join("."), v) : v }; };

function RowsEditor({ rows, cols, onChange, add }: { rows: any[]; cols: { key: string; label: string; width?: string; options?: [string, string][] }[]; onChange: (r: any[]) => void; add: any }) {
  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="flex items-end gap-2">
          {cols.map((c) => <Field key={c.key} label={i === 0 ? c.label : ""} className={c.width ?? "flex-1"}>{c.options ? <select value={r[c.key]} aria-label={c.label} onChange={(e) => onChange(rows.map((x, n) => (n === i ? { ...x, [c.key]: e.target.value } : x)))} className="h-10 w-full rounded-[10px] border border-line bg-white px-2 text-[14.5px]">{c.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select> : <Input aria-label={c.label} value={r[c.key]} onChange={(e) => onChange(rows.map((x, n) => (n === i ? { ...x, [c.key]: e.target.value } : x)))} />}</Field>)}
          <IconButton label="Retirer" onClick={() => onChange(rows.filter((_, n) => n !== i))}><Trash size={16} /></IconButton>
        </div>
      ))}
      <Button size="sm" variant="secondary" icon={<Plus size={14} />} onClick={() => onChange([...rows, add])}>Ajouter</Button>
    </div>
  );
}

function Countries({ value, onChange }: { value: Record<string, string[]>; onChange: (v: Record<string, string[]>) => void }) {
  const [name, setName] = useState("");
  const rename = (from: string, to: string) => onChange(Object.fromEntries(Object.entries(value).map(([k, v]) => [k === from ? to : k, v])));
  return (
    <div className="space-y-3">
      {Object.entries(value).map(([country, cities], i) => (
        <div key={i} className="grid gap-2 rounded-xl bg-mist p-3 sm:grid-cols-[200px_1fr_auto]">
          <Input aria-label="Pays" value={country} onChange={(e) => rename(country, e.target.value)} />
          <Input aria-label={`Villes de ${country}`} value={cities.join(", ")} onChange={(e) => onChange({ ...value, [country]: e.target.value.split(",").map((c) => c.trimStart()) })} placeholder="Villes séparées par des virgules" />
          <IconButton label={`Retirer ${country}`} onClick={() => onChange(Object.fromEntries(Object.entries(value).filter(([k]) => k !== country)))}><Trash size={16} /></IconButton>
        </div>
      ))}
      <div className="flex gap-2"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nouveau pays" className="max-w-56" aria-label="Nouveau pays" /><Button variant="secondary" disabled={!name.trim() || name.trim() in value} onClick={() => { onChange({ ...value, [name.trim()]: [] }); setName(""); }}>Ajouter le pays</Button></div>
    </div>
  );
}

function Settings() {
  const { can } = useAdmin();
  const { say } = useFeedback();
  const { data, error, reload } = useApi<{ values: any; defaults: any }>("/settings");
  const sections = useMemo(() => SECTIONS.filter((s) => can("settings") || can(s.perm)), [can]);
  const [key, setKey] = useState(sections[0]?.key);
  // Le brouillon garde la rubrique à laquelle il appartient : on n'affiche jamais celui d'une autre rubrique.
  const [held, setHeld] = useState<{ key: string; value: any } | null>(null);
  const draft = held && held.key === key ? held.value : null;
  const setDraft = (value: any) => setHeld({ key: key!, value });
  const [busy, setBusy] = useState(false);
  const section = sections.find((s) => s.key === key)!;
  useEffect(() => { if (data && key) setHeld({ key, value: structuredClone(data.values[key]) }); }, [data, key]);
  const dirty = !!data && !!draft && JSON.stringify(draft) !== JSON.stringify(data.values[key]);
  useEffect(() => { const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); }; window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [dirty]);
  const save = async () => {
    setBusy(true);
    let value = draft;
    if (key === "countries") value = Object.fromEntries(Object.entries(draft as Record<string, string[]>).filter(([k]) => k.trim()).map(([k, v]) => [k.trim(), v.map((c) => c.trim()).filter(Boolean)]));
    if (key === "lists") value = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, Array.isArray(v) && typeof v[0] !== "object" ? (v as string[]).map((x) => x.trim()).filter(Boolean) : v]));
    try { await api("PUT", `/settings/${key}`, { value }); say("Réglages enregistrés. Ils s'appliquent dans l'application en moins d'une minute."); await reload(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  const field = (f: F) => {
    const v = get(draft, f.path), put = (x: unknown) => setDraft(set(draft, f.path, x));
    if (f.type === "bool") return <Switch key={f.path} label={f.label} hint={f.hint} checked={!!v} onChange={put} />;
    if (f.type === "lines") return <Field key={f.path} label={f.label} hint={`${(v ?? []).filter((x: string) => x.trim()).length} éléments`}><Textarea value={(v ?? []).join("\n")} onChange={(e) => put(e.target.value.split("\n"))} className="min-h-32" /></Field>;
    if (f.type === "long") return <Field key={f.path} label={f.label} hint={f.hint} className="sm:col-span-2"><Textarea value={v ?? ""} onChange={(e) => put(e.target.value)} className="min-h-20" /></Field>;
    if (typeof v === "number" || f.type === "percent" || f.type === "number") {
      const pc = f.type === "percent";
      return <Field key={f.path} label={f.label} hint={f.hint}><div className="relative"><Input type="number" min={0} step={pc ? 0.5 : 1} value={pc ? Math.round(v * 1000) / 10 : v} onChange={(e) => put(pc ? (+e.target.value || 0) / 100 : +e.target.value || 0)} className={cx((pc || f.unit) && "pr-24")} />{(pc || f.unit) && <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13.5px] text-muted">{pc ? "%" : f.unit}</span>}</div></Field>;
    }
    return <Field key={f.path} label={f.label} hint={f.hint} className={f.type === "text" ? "sm:col-span-2" : ""}><Input value={v ?? ""} onChange={(e) => put(e.target.value)} /></Field>;
  };
  if (error) return <ErrorNote message={error} retry={reload} />;
  return (
    <>
      <PageHeader title="Réglages" description="Tout ce qui se règle sans développeur. Chaque modification est enregistrée dans le journal." />
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Rubriques des réglages" className="scroll-thin flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {sections.map((s) => <button key={s.key} aria-current={s.key === key} onClick={() => { if (!dirty || confirm("Quitter sans enregistrer vos modifications ?")) setKey(s.key); }} className={cx("h-9 shrink-0 rounded-[10px] px-3 text-left text-[14px] font-medium whitespace-nowrap transition-colors", s.key === key ? "bg-brand-100 font-semibold text-brand-800" : "text-muted hover:bg-white hover:text-ink")}>{s.title}</button>)}
        </nav>
        <Panel>
          <PanelHead title={section.title} description={section.text} action={data && JSON.stringify(data.values[key]) !== JSON.stringify(data.defaults[key]) ? <Button size="sm" variant="ghost" icon={<ArrowCounterClockwise size={14} />} onClick={() => setDraft(structuredClone(data.defaults[key]))}>Valeurs d'origine</Button> : undefined} />
          {!draft || !data ? <Rows /> : (
            <div className="space-y-7 p-5">
              {section.groups.map((g, i) => (
                <div key={i}>
                  {g.title && <h3 className="mb-3 font-display text-[15.5px] font-semibold">{g.title}</h3>}
                  {g.fields && <div className={cx("grid gap-x-5 gap-y-4", g.fields.every((f) => f.type === "bool") ? "max-w-xl" : "sm:grid-cols-2")}>{g.fields.map(field)}</div>}
                  {g.special === "reactions" && <RowsEditor rows={draft.reactions} onChange={(reactions) => setDraft({ ...draft, reactions })} add={{ key: "", label: "", emoji: "" }} cols={[{ key: "emoji", label: "Émoji", width: "w-20" }, { key: "label", label: "Libellé" }, { key: "key", label: "Identifiant (ne pas changer après usage)" }]} />}
                  {g.special === "payments" && <RowsEditor rows={draft.paymentMethods} onChange={(paymentMethods) => setDraft({ ...draft, paymentMethods })} add={{ id: "", name: "", kind: "mobile" }} cols={[{ key: "name", label: "Nom affiché" }, { key: "id", label: "Identifiant chez le prestataire" }, { key: "kind", label: "Type", width: "w-40", options: [["mobile", "Mobile Money"], ["card", "Carte bancaire"]] }]} />}
                  {g.special === "countries" && <Countries value={draft} onChange={setDraft} />}
                </div>
              ))}
            </div>
          )}
          <div className="sticky bottom-0 flex items-center justify-end gap-3 rounded-b-2xl border-t border-line bg-white/95 px-5 py-3 backdrop-blur">
            {dirty && <span className="mr-auto text-[13.5px] font-medium text-warn">Modifications non enregistrées</span>}
            <Button variant="secondary" disabled={!dirty || busy} onClick={() => setDraft(structuredClone(data!.values[key]))}>Annuler</Button>
            <Button loading={busy} disabled={!dirty} onClick={save}>Enregistrer</Button>
          </div>
        </Panel>
      </div>
    </>
  );
}
export default function Page() { return <Guard perms={["settings", "commerce"]}><Settings /></Guard>; }
