"use client";
import { ArrowCounterClockwise, Plus, Trash } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { Guard, useAdmin } from "@/components/shell";
import { Badge, Button, ErrorNote, Field, IconButton, ImageField, Input, PageHeader, Panel, PanelHead, Rows, Switch, Textarea, useFeedback } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { cx } from "@/lib/format";

type F = { path: string; label: string; hint?: string; type?: "number" | "percent" | "bool" | "text" | "long" | "lines" | "image" | "doc"; unit?: string; ratio?: string };
type Section = { key: string; title: string; text: string; perm: "settings" | "commerce"; groups: { title?: string; fields?: F[]; special?: "reactions" | "payments" | "countries" | "profiles" | "motivations" }[] };
const reason = (id: string, title: string): Section["groups"][number] => ({ title, fields: [{ path: `reasons.items.${id}.label`, label: "Étiquette", hint: "Un ou deux mots, au-dessus du titre.", type: "text" }, { path: `reasons.items.${id}.title`, label: "Titre", type: "text" }, { path: `reasons.items.${id}.text`, label: "Texte", type: "long" }, { path: `reasons.items.${id}.points`, label: "Points forts", hint: "Un par ligne.", type: "lines" }, { path: `reasons.items.${id}.chip`, label: "Bulle sur l'image", hint: "Une courte phrase, comme une notification de l'application. Vide : pas de bulle.", type: "text" }, { path: `reasons.items.${id}.image`, label: "Image", type: "image", ratio: "5/4" }, { path: `reasons.items.${id}.alt`, label: "Description de l'image", hint: "Lue aux personnes malvoyantes.", type: "text" }] });
const legalPage = (id: string, title: string): Section["groups"][number] => ({ title, fields: [{ path: `${id}.title`, label: "Titre de la page" }, { path: `${id}.updated`, label: "Dernière mise à jour", hint: "Par exemple : 14 décembre 2026." }, { path: `${id}.text`, label: "Texte", type: "doc" }] });
const SECTIONS: Section[] = [
  { key: "stores", title: "Téléchargement", perm: "settings", text: "Les boutons de téléchargement du site apparaissent dès que vous activez une application.", groups: [
    { title: "Android", fields: [{ path: "androidAvailable", label: "Application Android disponible", type: "bool" }, { path: "androidUrl", label: "Lien Google Play", type: "text" }] },
    { title: "iPhone", fields: [{ path: "iosAvailable", label: "Application iPhone disponible", type: "bool" }, { path: "iosUrl", label: "Lien App Store", type: "text" }] } ] },
  { key: "site", title: "Site public", perm: "settings", text: "Textes et liens de la page d'accueil.", groups: [{ fields: [{ path: "heroTitle", label: "Titre principal", type: "long" }, { path: "heroText", label: "Texte d'introduction", type: "long" }, { path: "contactEmail", label: "E-mail de contact" }, { path: "instagram", label: "Lien Instagram" }, { path: "facebook", label: "Lien Facebook" }, { path: "tiktok", label: "Lien TikTok" }, { path: "whatsapp", label: "Lien WhatsApp" }] }] },
  { key: "landing", title: "Page d'accueil", perm: "settings", text: "Les textes et les images de la page d'accueil du site, section par section. Le titre principal et les liens se règlent dans « Site public ».", groups: [
    { title: "En-tête", fields: [{ path: "hero.image", label: "Photo principale", type: "image", ratio: "3/4" }, { path: "hero.alt", label: "Description de la photo", hint: "Lue aux personnes malvoyantes.", type: "text" }, { path: "seal", label: "Texte du sceau qui tourne", hint: "Séparez les groupes de mots par ✦.", type: "text" }] },
    { title: "Bandeaux défilants", fields: [{ path: "wordsA", label: "Bandeau violet", type: "lines" }, { path: "wordsB", label: "Bandeau doré", type: "lines" }] },
    { title: "Raisons de nous rejoindre", fields: [{ path: "reasons.title", label: "Titre", type: "text" }, { path: "reasons.text", label: "Texte", type: "long" }] },
    reason("mariage", "Raison « Trouver l'âme sœur »"), reason("amis", "Raison « Se faire des amis »"), reason("priere", "Raison « Être porté dans la prière »"), reason("foi", "Raison « Grandir dans sa foi »"), reason("oeuvres", "Raison « Servir et s'engager »"),
    { title: "Carrousel de profils", fields: [{ path: "profiles.title", label: "Titre", type: "text" }, { path: "profiles.text", label: "Texte", type: "long" }, { path: "profiles.note", label: "Mention sous le carrousel", type: "text" }] },
    { special: "profiles" },
    { title: "Pensée du jour", fields: [{ path: "thought.label", label: "Phrase au-dessus du verset", hint: "Le verset affiché est la pensée du jour publiée dans « Pensées du jour ».", type: "text" }] },
    { title: "Confiance", fields: [{ path: "trust.title", label: "Titre", hint: "Le dernier mot est mis en lumière.", type: "text" }, { path: "trust.items.0.title", label: "Premier engagement" }, { path: "trust.items.0.text", label: "Son texte", type: "long" }, { path: "trust.items.1.title", label: "Deuxième engagement" }, { path: "trust.items.1.text", label: "Son texte", type: "long" }, { path: "trust.items.2.title", label: "Troisième engagement" }, { path: "trust.items.2.text", label: "Son texte", type: "long" }] },
    { title: "Événements", fields: [{ path: "events.title", label: "Titre", hint: "Les trois prochains événements publiés s'affichent tout seuls." }, { path: "events.text", label: "Texte" }] },
    { title: "Premium", fields: [{ path: "premium.title", label: "Titre", type: "text" }, { path: "premium.text", label: "Texte", type: "long" }, { path: "premium.discovery", label: "Avantage « onglet Découverte »" }, { path: "premium.seeLikes", label: "Avantage « voir qui m'a liké »" }, { path: "premium.unlimitedLikes", label: "Avantage « likes illimités »" }, { path: "premium.advancedFilters", label: "Avantage « filtres avancés »" }, { path: "premium.longerVoice", label: "Avantage « messages vocaux plus longs »" }, { path: "premium.morePrayers", label: "Avantage « plus de prières »", hint: "Un avantage désactivé dans « Avantages Premium » disparaît du site." }] },
    { title: "Appel à télécharger", fields: [{ path: "download.title", label: "Titre", type: "text" }, { path: "download.text", label: "Texte", type: "long" }] },
    { title: "Pied de page", fields: [{ path: "footer", label: "Phrase sous le logo", type: "long" }] } ] },
  { key: "legal", title: "Pages légales", perm: "settings", text: "Le texte des trois pages légales du site. Une ligne qui commence par « ## » fait un intertitre, par « - » une liste, par « 1. » une liste numérotée. **gras** met en gras, [texte](/page) fait un lien et {email} affiche votre e-mail de contact. À faire relire par un juriste.", groups: [legalPage("conditions", "Conditions d'utilisation"), legalPage("privacy", "Politique de confidentialité"), legalPage("deletion", "Suppression de compte")] },
  { key: "app", title: "Application", perm: "settings", text: "Maintenance, version minimale et liens légaux.", groups: [{ fields: [{ path: "maintenance", label: "Application en maintenance", hint: "Les membres voient votre message à la place de l'application.", type: "bool" }, { path: "maintenanceMessage", label: "Message de maintenance", type: "long" }, { path: "minVersion", label: "Version minimale acceptée", hint: "En dessous, l'application demande une mise à jour." }, { path: "supportEmail", label: "E-mail du support" }, { path: "cguUrl", label: "Lien des conditions d'utilisation" }, { path: "privacyUrl", label: "Lien de la politique de confidentialité" }] }] },
  { key: "events", title: "Événements", perm: "settings", text: "Ce que les membres peuvent proposer dans l'application, qui s'adapte aussitôt. L'équipe peut toujours créer des événements officiels depuis « Événements ». La commission se règle dans « Frais de service », le nombre d'événements par mois et de billets par commande dans « Quotas ».", groups: [
    { title: "Propositions des membres", fields: [{ path: "memberCreation", label: "Les membres peuvent proposer des événements", hint: "Désactivé : le bouton « Proposer un événement » disparaît de l'application.", type: "bool" }, { path: "requireReview", label: "Relire chaque proposition avant publication", hint: "Désactivé : un événement proposé est publié tout de suite, sans passer par l'équipe.", type: "bool" }] },
    { title: "Types d'événements autorisés aux membres", fields: [{ path: "freeEvents", label: "Événements gratuits", hint: "Entrée libre et gratuit sur inscription.", type: "bool" }, { path: "paidEvents", label: "Événements payants", hint: "Avec billets. À laisser désactivé tant que le paiement n'est pas en service.", type: "bool" }, { path: "minTicketPrice", label: "Prix minimal d'un billet", unit: "FCFA" }] } ] },
  { key: "fees", title: "Frais de service", perm: "commerce", text: "Ce que CoeurUni prélève sur les billets, payé par l'acheteur en plus du prix.", groups: [{ fields: [{ path: "serviceRate", label: "Frais de service sur chaque billet", type: "percent", hint: "30 % au plus." }, { path: "serviceMin", label: "Minimum par billet", unit: "FCFA" }, { path: "proFeatureDiscount", label: "Réduction Pro sur la mise à la une", type: "percent" }] }] },
  { key: "quotas", title: "Quotas", perm: "settings", text: "Ce que chaque membre peut faire, vérifié par le serveur.", groups: [
    { title: "Compte gratuit", fields: [{ path: "freeLikesPerDay", label: "Likes par jour" }, { path: "prayerFree.ecrit", label: "Intentions de prière écrites par mois" }, { path: "prayerFree.audio", label: "Intentions de prière audio par mois" }, { path: "freeEventsPerMonth", label: "Événements proposés par mois sans Pro" }, { path: "voiceFree.perDay", label: "Messages vocaux par jour" }, { path: "voiceFree.maxSec", label: "Durée d'un message vocal", unit: "secondes", hint: "De 5 à 600 secondes." }] },
    { title: "Premium", fields: [{ path: "prayerPremium.ecrit", label: "Intentions écrites par mois" }, { path: "prayerPremium.audio", label: "Intentions audio par mois" }, { path: "voicePremium.perDay", label: "Messages vocaux par jour" }, { path: "voicePremium.maxSec", label: "Durée d'un message vocal", unit: "secondes", hint: "De 5 à 600 secondes." }] },
    { title: "Limites contre les abus", fields: [{ path: "messagesPerMinute", label: "Messages par minute" }, { path: "postsPerDay", label: "Publications par jour" }, { path: "storiesPerDay", label: "Stories par jour" }, { path: "commentsPerHour", label: "Commentaires par heure" }, { path: "friendRequestsPerDay", label: "Demandes d'ami par jour" }, { path: "storyHours", label: "Durée de vie d'une story", unit: "heures" }, { path: "maxTicketsPerOrder", label: "Billets par commande" }] } ] },
  { key: "premiumPerks", title: "Avantages Premium", perm: "commerce", text: "Ce que débloque l'abonnement Premium.", groups: [{ fields: [{ path: "discovery", label: "Onglet Découverte", hint: "La grille de tous les profils, avec recherche et tris. Sans Premium, deux profils seulement sont visibles.", type: "bool" }, { path: "seeLikes", label: "Voir qui m'a liké", type: "bool" }, { path: "unlimitedLikes", label: "Likes illimités", type: "bool" }, { path: "advancedFilters", label: "Filtres avancés", type: "bool" }, { path: "longerVoice", label: "Messages vocaux plus longs et plus nombreux", hint: "Les durées et les nombres se règlent dans « Quotas ».", type: "bool" }, { path: "morePrayers", label: "Plus d'intentions de prière", type: "bool" }] }] },
  { key: "proPerks", title: "Avantages Pro", perm: "commerce", text: "Ce que débloque CoeurUni Pro pour les organisateurs.", groups: [{ fields: [{ path: "unlimitedEvents", label: "Événements illimités", type: "bool" }, { path: "dashboard", label: "Tableau de bord des ventes", type: "bool" }, { path: "checkIn", label: "Validation des billets à l'entrée", type: "bool" }, { path: "featureDiscount", label: "Réduction sur la mise à la une", type: "bool" }] }] },
  { key: "referral", title: "Parrainage", perm: "commerce", text: "La récompense d'un membre qui fait venir ses proches.", groups: [{ fields: [{ path: "goal", label: "Filleuls à réunir" }, { path: "premiumDays", label: "Récompense : jours de Premium", unit: "jours" }, { path: "boostDays", label: "Ou : jours de Boost", unit: "jours" }] }] },
  { key: "moderation", title: "Modération automatique", perm: "settings", text: "Les sanctions automatiques restent toujours révisables par un modérateur.", groups: [{ fields: [{ path: "autoHideAfterReports", label: "Masquer un contenu après", unit: "signalements" }, { path: "autoSuspendAfterReports", label: "Suspendre un membre après", unit: "signalements" }, { path: "autoSuspendDays", label: "Durée de la suspension automatique", unit: "jours" }, { path: "maxAccountsPerDevice", label: "Comptes par appareil avant alerte" }, { path: "maxSignupsPerIpPerDay", label: "Inscriptions par adresse IP et par jour avant alerte" }] }] },
  { key: "limits", title: "Tailles et longueurs", perm: "settings", text: "Longueur des textes, durée des audios, poids des images.", groups: [
    { title: "Textes, en caractères", fields: [{ path: "text.message", label: "Message privé" }, { path: "text.post", label: "Publication" }, { path: "text.temoignage", label: "Témoignage" }, { path: "text.comment", label: "Commentaire" }, { path: "text.prayer", label: "Intention de prière" }, { path: "text.prayerThanks", label: "Remerciement après une prière" }, { path: "text.storyCaption", label: "Légende de story" }, { path: "text.bio", label: "Présentation du profil" }, { path: "text.name", label: "Prénom et nom" }, { path: "text.job", label: "Métier" }, { path: "text.church", label: "Église" }, { path: "text.eventTitle", label: "Titre d'événement" }, { path: "text.eventPlace", label: "Lieu d'événement" }, { path: "text.eventAbout", label: "Description d'événement" }, { path: "text.tierName", label: "Nom d'un billet" }] },
    { title: "Audio et images", fields: [{ path: "audio.postSec", label: "Audio d'une publication", unit: "secondes" }, { path: "audio.prayerSec", label: "Audio d'une prière", unit: "secondes" }, { path: "audio.maxMb", label: "Poids d'un audio", unit: "Mo" }, { path: "image.maxMb", label: "Poids d'une image", unit: "Mo" }, { path: "image.minProfileSide", label: "Côté minimal d'une photo de profil", unit: "pixels" }] } ] },
  { key: "lists", title: "Listes de choix", perm: "settings", text: "Les choix proposés dans l'application. Un élément par ligne, dans l'ordre d'affichage.", groups: [
    { title: "Motivations", special: "motivations" },
    { title: "Profil", fields: [{ path: "confessions", label: "Confessions", type: "lines" }, { path: "practices", label: "Pratique religieuse", type: "lines" }, { path: "intents", label: "Projet de couple", hint: "Demandé seulement aux membres venus pour le mariage.", type: "lines" }, { path: "timelines", label: "Échéance du projet", type: "lines" }, { path: "expectations", label: "Attentes", type: "lines" }, { path: "interests", label: "Centres d'intérêt", type: "lines" }] },
    { title: "Contenus", fields: [{ path: "eventCategories", label: "Catégories d'événements", type: "lines" }, { path: "videoCategories", label: "Catégories de vidéos", type: "lines" }, { path: "quizLevels", label: "Niveaux de quiz", type: "lines" }, { path: "reportReasons", label: "Motifs de signalement", type: "lines" }] },
    { title: "Réactions aux publications", special: "reactions" }, { title: "Moyens de paiement", special: "payments" } ] },
  { key: "countries", title: "Pays et villes", perm: "settings", text: "Les pays ouverts à l'inscription et leurs villes.", groups: [{ special: "countries" }] },
];
const DEMO = "demo";

const get = (o: any, path: string) => path.split(".").reduce((x, k) => x?.[k], o);
const set = (o: any, path: string, v: unknown): any => { const [k, ...rest] = path.split("."), next = rest.length ? set(o?.[k] ?? {}, rest.join("."), v) : v; return Array.isArray(o) ? o.map((x, i) => (String(i) === k ? next : x)) : { ...o, [k]: next }; };
/** Retire les lignes vides des listes de mots avant l'enregistrement. */
const tidy = (v: any): any => (Array.isArray(v) ? (v.every((x) => typeof x === "string") ? v.map((x: string) => x.trim()).filter(Boolean) : v.map(tidy)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)])) : typeof v === "string" ? v.trim() : v);

type Profile = { image: string; name: string; age: number; city: string; confession: string; certified: boolean };
function Profiles({ value, onChange }: { value: Profile[]; onChange: (v: Profile[]) => void }) {
  const put = (i: number, patch: Partial<Profile>) => onChange(value.map((p, n) => (n === i ? { ...p, ...patch } : p)));
  return (
    <div>
      <p className="mb-3 text-[13.5px] text-muted">Les cartes qui tournent sur la page d'accueil : de 6 à 12 profils d'exemple. N'utilisez que des photos dont vous avez les droits, jamais celle d'un vrai membre sans son accord.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {value.map((p, i) => (
          <div key={i} className="space-y-2.5 rounded-xl bg-mist p-3">
            <ImageField value={p.image} onChange={(image) => put(i, { image: image ?? "" })} label={`Photo du profil ${i + 1}`} ratio="4/5" compact />
            <div className="grid grid-cols-[1fr_76px] gap-2"><Input aria-label="Prénom" placeholder="Prénom" value={p.name} onChange={(e) => put(i, { name: e.target.value })} /><Input aria-label="Âge" type="number" min={18} max={99} value={p.age || ""} onChange={(e) => put(i, { age: +e.target.value || 0 })} /></div>
            <div className="grid grid-cols-2 gap-2"><Input aria-label="Ville" placeholder="Ville" value={p.city} onChange={(e) => put(i, { city: e.target.value })} /><Input aria-label="Confession" placeholder="Confession" value={p.confession} onChange={(e) => put(i, { confession: e.target.value })} /></div>
            <div className="flex items-center justify-between gap-2"><Switch label="Badge certifié" checked={!!p.certified} onChange={(certified) => put(i, { certified })} /><IconButton label={`Retirer le profil ${i + 1}`} onClick={() => onChange(value.filter((_, n) => n !== i))}><Trash size={16} /></IconButton></div>
          </div>
        ))}
      </div>
      <Button size="sm" variant="secondary" className="mt-3" icon={<Plus size={14} />} disabled={value.length >= 12} onClick={() => onChange([...value, { image: "", name: "", age: 28, city: "", confession: "", certified: false }])}>Ajouter un profil</Button>
    </div>
  );
}

type DemoState = { installed: boolean; at: string | null; members: number; events: number };
function Demo() {
  const { admin } = useAdmin();
  const { say, ask } = useFeedback();
  const { data, error, reload } = useApi<DemoState>("/demo");
  const [busy, setBusy] = useState(false);
  const boss = admin.role === "SUPER_ADMIN";
  const run = async (method: "POST" | "DELETE", confirmed = false): Promise<void> => {
    if (method === "DELETE" && !confirmed) {
      return ask({ title: "Retirer les données de démonstration ?", text: "Les membres fictifs, leurs publications, leurs paiements et leurs événements seront supprimés.", confirm: "Retirer", danger: true, run: () => run("DELETE", true) });
    }
    setBusy(true);
    try { await api(method, "/demo"); say(method === "POST" ? "Données de démonstration installées." : "Données de démonstration retirées."); await reload(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  return (
    <Panel>
      <PanelHead title="Données de démonstration" description="Les membres, publications, prières et événements du prototype, pour présenter le back-office et l'application avant l'ouverture." />
      {error ? <ErrorNote message={error} retry={reload} /> : !data ? <Rows n={3} /> : (
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={data.installed ? "warn" : "neutral"}>{data.installed ? "Installées" : "Non installées"}</Badge>
            {data.installed && <span className="text-[14.5px] text-muted">{data.members} membres fictifs et {data.events} événements{data.at ? `, depuis le ${new Date(data.at).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}` : ""}</span>}
          </div>
          <ul className="max-w-[70ch] list-disc space-y-1.5 pl-5 text-[14.5px] text-muted">
            <li>Les comptes fictifs ont une adresse en « @proto.coeuruni.test » : personne ne peut s'y connecter et ils ne reçoivent aucun e-mail.</li>
            <li>Leurs paiements sont fictifs eux aussi : tant qu'ils sont là, les recettes du tableau de bord ne sont pas réelles.</li>
            <li>Les membres de l'application voient ces profils. Retirez-les avant l'ouverture au public.</li>
            <li>Les pensées du jour, fiches, quiz et vidéos ne sont pas concernés : ce sont vos contenus, ils restent.</li>
          </ul>
          {boss ? (data.installed
            ? <Button variant="danger" loading={busy} icon={<Trash size={16} />} onClick={() => run("DELETE")}>Retirer les données de démonstration</Button>
            : <Button loading={busy} icon={<Plus size={16} />} onClick={() => run("POST")}>Installer les données de démonstration</Button>)
            : <p className="text-[14.5px] text-muted">Seul un super administrateur peut les installer ou les retirer.</p>}
        </div>
      )}
    </Panel>
  );
}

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
  const { say, ask } = useFeedback();
  const { data, error, reload } = useApi<{ values: any; defaults: any }>("/settings");
  const sections = useMemo(() => SECTIONS.filter((s) => can("settings") || can(s.perm)), [can]);
  const [key, setKey] = useState(sections[0]?.key);
  // Le brouillon garde la rubrique à laquelle il appartient : on n'affiche jamais celui d'une autre rubrique.
  const [held, setHeld] = useState<{ key: string; value: any } | null>(null);
  const draft = held && held.key === key ? held.value : null;
  const setDraft = (value: any) => setHeld({ key: key!, value });
  const [busy, setBusy] = useState(false);
  const section = sections.find((s) => s.key === key) ?? sections[0];
  useEffect(() => { if (data && key && key !== DEMO) setHeld({ key, value: structuredClone(data.values[key]) }); }, [data, key]);
  const dirty = key !== DEMO && !!data && !!draft && JSON.stringify(draft) !== JSON.stringify(data.values[key]);
  useEffect(() => { const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); }; window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn); }, [dirty]);
  const save = async () => {
    setBusy(true);
    let value = draft;
    if (key === "countries") value = Object.fromEntries(Object.entries(draft as Record<string, string[]>).filter(([k]) => k.trim()).map(([k, v]) => [k.trim(), v.map((c) => c.trim()).filter(Boolean)]));
    if (key === "landing") value = tidy(draft);
    if (key === "lists") value = Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, Array.isArray(v) && typeof v[0] !== "object" ? (v as string[]).map((x) => x.trim()).filter(Boolean) : v]));
    try { await api("PUT", `/settings/${key}`, { value }); say(["landing", "legal", "site", "stores"].includes(key!) ? "Enregistré. Le site se met à jour en une à deux minutes." : "Réglages enregistrés. Ils s'appliquent dans l'application en moins d'une minute."); await reload(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  const field = (f: F) => {
    const v = get(draft, f.path), put = (x: unknown) => setDraft(set(draft, f.path, x));
    if (f.type === "bool") return <Switch key={f.path} label={f.label} hint={f.hint} checked={!!v} onChange={put} />;
    if (f.type === "lines") return <Field key={f.path} label={f.label} hint={`${(v ?? []).filter((x: string) => x.trim()).length} éléments`}><Textarea value={(v ?? []).join("\n")} onChange={(e) => put(e.target.value.split("\n"))} className="min-h-32" /></Field>;
    if (f.type === "image") return <div key={f.path}><ImageField value={v} onChange={(url) => put(url ?? "")} label={f.label} ratio={f.ratio} /></div>;
    if (f.type === "doc") return <Field key={f.path} label={f.label} hint={f.hint} className="sm:col-span-2"><Textarea value={v ?? ""} onChange={(e) => put(e.target.value)} className="min-h-[420px] text-[14.5px] leading-[1.6]" spellCheck /></Field>;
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
          {[...sections, ...(can("settings") ? [{ key: DEMO, title: "Données de démonstration" }] : [])].map((s) => <button key={s.key} aria-current={s.key === key} onClick={() => { if (!dirty) setKey(s.key); else ask({ title: "Quitter sans enregistrer ?", text: "Vos modifications de cette section ne sont pas enregistrées. Elles seront perdues.", confirm: "Quitter sans enregistrer", danger: true, run: async () => setKey(s.key) }); }} className={cx("h-9 shrink-0 rounded-[10px] px-3 text-left text-[14px] font-medium whitespace-nowrap transition-colors", s.key === key ? "bg-brand-100 font-semibold text-brand-800" : "text-muted hover:bg-white hover:text-ink")}>{s.title}</button>)}
        </nav>
        {key === DEMO ? <Demo /> : <Panel>
          <PanelHead title={section.title} description={section.text} action={data && JSON.stringify(data.values[key]) !== JSON.stringify(data.defaults[key]) ? <Button size="sm" variant="ghost" icon={<ArrowCounterClockwise size={14} />} onClick={() => setDraft(structuredClone(data.defaults[key]))}>Valeurs d'origine</Button> : undefined} />
          {!draft || !data ? <Rows /> : (
            <div className="space-y-7 p-5">
              {section.groups.map((g, i) => (
                <div key={i}>
                  {g.title && <h3 className="mb-3 font-display text-[15.5px] font-semibold">{g.title}</h3>}
                  {g.fields && <div className={cx("grid gap-x-5 gap-y-4", g.fields.every((f) => f.type === "bool") ? "max-w-xl" : "sm:grid-cols-2")}>{g.fields.map(field)}</div>}
                  {g.special === "reactions" && <RowsEditor rows={draft.reactions} onChange={(reactions) => setDraft({ ...draft, reactions })} add={{ key: "", label: "", emoji: "" }} cols={[{ key: "emoji", label: "Émoji", width: "w-20" }, { key: "label", label: "Libellé" }, { key: "key", label: "Identifiant (ne pas changer après usage)" }]} />}
                  {g.special === "payments" && <RowsEditor rows={draft.paymentMethods} onChange={(paymentMethods) => setDraft({ ...draft, paymentMethods })} add={{ id: "", name: "", kind: "mobile" }} cols={[{ key: "name", label: "Nom affiché" }, { key: "id", label: "Identifiant chez le prestataire" }, { key: "kind", label: "Type", width: "w-40", options: [["mobile", "Mobile Money"], ["card", "Carte bancaire"]] }]} />}
                  {g.special === "motivations" && <><p className="mb-3 max-w-[70ch] text-[13.5px] text-muted">Ce que le membre vient chercher sur CoeurUni ; il en choisit au moins une. Seule la motivation « mariage » ouvre les rencontres : gardez-la, et ne changez pas un identifiant déjà utilisé par des membres.</p><RowsEditor rows={draft.motivations ?? []} onChange={(motivations) => setDraft({ ...draft, motivations })} add={{ id: "", label: "" }} cols={[{ key: "label", label: "Libellé affiché" }, { key: "id", label: "Identifiant (ne pas changer après usage)" }]} /></>}
                  {g.special === "countries" && <Countries value={draft} onChange={setDraft} />}
                  {g.special === "profiles" && <Profiles value={draft.profiles?.list ?? []} onChange={(list) => setDraft({ ...draft, profiles: { ...draft.profiles, list } })} />}
                </div>
              ))}
            </div>
          )}
          <div className="sticky bottom-0 flex items-center justify-end gap-3 rounded-b-2xl border-t border-line bg-white/95 px-5 py-3 backdrop-blur">
            {dirty && <span className="mr-auto text-[13.5px] font-medium text-warn">Modifications non enregistrées</span>}
            <Button variant="secondary" disabled={!dirty || busy} onClick={() => setDraft(structuredClone(data!.values[key]))}>Annuler</Button>
            <Button loading={busy} disabled={!dirty} onClick={save}>Enregistrer</Button>
          </div>
        </Panel>}
      </div>
    </>
  );
}
export default function Page() { return <Guard perms={["settings", "commerce"]}><Settings /></Guard>; }
