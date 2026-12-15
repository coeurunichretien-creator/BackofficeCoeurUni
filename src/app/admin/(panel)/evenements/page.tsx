"use client";
import { CalendarStar, PencilSimple, Plus, Star, Trash } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ContentStatus } from "@/components/labels";
import { Guard, useAdmin } from "@/components/shell";
import { Badge, Button, Drawer, Empty, ErrorNote, Field, IconButton, ImageField, Info, Input, PageHeader, Pager, Panel, Rows, Search, Segmented, Select, Switch, Table, Textarea, useFeedback, type Col } from "@/components/ui";
import { api, qs, useApi } from "@/lib/api";
import { useSettings } from "@/lib/config";
import { dateTime, day, fcfa, num, toLocalInput } from "@/lib/format";

type Tier = { id?: string; name: string; perks: string; presale: number; door: number; seats: number };
type Form = { id?: string; title: string; category: string; imageUrl: string | null; startsAt: string; durationH: number; online: boolean; onlineUrl: string; country: string; city: string; place: string; description: string; program: string; organizerName: string; seats: number; mode: Mode; videoUrl: string; tiers: Tier[] };
type Mode = "open" | "registration" | "tickets";
const MODES: { value: Mode; label: string; text: string }[] = [
  { value: "open", label: "Entrée libre", text: "Sans inscription ni billet : chacun vient librement. Aucune place n'est comptée." },
  { value: "registration", label: "Inscription gratuite", text: "Les membres réservent leur place sans payer. Le nombre de places est limité." },
  { value: "tickets", label: "Billets payants", text: "Les membres achètent leur billet. Les frais de service s'ajoutent au prix pour l'acheteur." },
];
const MODE_LABEL: Record<string, string> = Object.fromEntries(MODES.map((m) => [m.value, m.label]));
/** Même contrôle que le serveur, pour prévenir avant l'envoi : un lien youtube.com ou youtu.be. */
const isYoutube = (u: string) => /^[\w-]{11}$/.test(u.trim()) || /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)[\w-]{11}/.test(u);

function EventForm({ initial, onDone }: { initial: Form; onDone: () => void }) {
  const s = useSettings();
  const { say } = useFeedback();
  const [f, setF] = useState(initial);
  const [busy, setBusy] = useState(false);
  const setTier = (i: number, p: Partial<Tier>) => setF({ ...f, tiers: f.tiers.map((t, n) => (n === i ? { ...t, ...p } : t)) });
  const cities: string[] = s?.countries[f.country] ?? [];
  const problem = f.title.trim().length < 5 ? "Titre trop court." : !f.startsAt ? "Indiquez la date." : f.place.trim().length < 2 ? "Indiquez le lieu." : f.description.trim().length < 10 ? "Décrivez l'événement." : f.organizerName.trim().length < 2 ? "Indiquez l'organisateur." : f.mode === "tickets" && (!f.tiers.length || f.tiers.some((t) => t.name.trim().length < 2 || t.seats < 1)) ? "Complétez chaque type de billet." : f.mode === "registration" && f.seats < 1 ? "Indiquez le nombre de places." : f.videoUrl.trim() && !isYoutube(f.videoUrl) ? "Le lien vidéo doit être un lien YouTube." : null;
  const save = async () => {
    setBusy(true);
    const body = { title: f.title, category: f.category, imageUrl: f.imageUrl, startsAt: new Date(f.startsAt).toISOString(), durationH: f.durationH, online: f.online, onlineUrl: f.online ? f.onlineUrl || null : null, country: f.online ? "" : f.country, city: f.online ? "" : f.city, place: f.place, description: f.description, program: f.program.split("\n").map((l) => l.trim()).filter(Boolean), organizerName: f.organizerName, videoUrl: f.videoUrl.trim() || null, openEntry: f.mode === "open", ...(f.mode === "tickets" ? { tiers: f.tiers.map((t) => ({ ...t, door: Math.max(t.door, t.presale) })) } : f.mode === "registration" ? { seats: f.seats, tiers: [] } : { tiers: [] }) };
    try { await api(f.id ? "PUT" : "POST", f.id ? `/events/${f.id}` : "/events", body); say(f.id ? "Événement modifié." : "Événement publié."); onDone(); } catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <Field label="Titre"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} maxLength={120} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Catégorie"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{[...new Set([...(s?.lists.eventCategories ?? []), f.category])].filter(Boolean).map((c: string) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Organisateur affiché"><Input value={f.organizerName} onChange={(e) => setF({ ...f, organizerName: e.target.value })} maxLength={80} /></Field>
        <Field label="Date et heure de début"><Input type="datetime-local" value={f.startsAt} onChange={(e) => setF({ ...f, startsAt: e.target.value })} /></Field>
        <Field label="Durée en heures"><Input type="number" min={1} max={240} value={f.durationH} onChange={(e) => setF({ ...f, durationH: +e.target.value || 1 })} /></Field>
      </div>
      <ImageField value={f.imageUrl} onChange={(imageUrl) => setF({ ...f, imageUrl })} label="Affiche" />
      <Switch label="Événement en ligne" checked={f.online} onChange={(online) => setF({ ...f, online })} />
      {f.online ? <Field label="Lien de connexion" hint="Visible seulement des inscrits."><Input value={f.onlineUrl} onChange={(e) => setF({ ...f, onlineUrl: e.target.value })} placeholder="https://" /></Field> : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pays"><Select value={f.country} onChange={(e) => setF({ ...f, country: e.target.value, city: s?.countries[e.target.value]?.[0] ?? "" })}><option value="">Choisir</option>{Object.keys(s?.countries ?? {}).map((c) => <option key={c}>{c}</option>)}</Select></Field>
          <Field label="Ville"><Select value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>{[...new Set([...cities, f.city])].filter(Boolean).map((c) => <option key={c}>{c}</option>)}</Select></Field>
        </div>
      )}
      <Field label={f.online ? "Plateforme (Zoom, YouTube…)" : "Lieu"}><Input value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} maxLength={120} /></Field>
      <Field label="Description"><Textarea value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} maxLength={3000} className="min-h-32" /></Field>
      <Field label="Programme" hint="Une étape par ligne."><Textarea value={f.program} onChange={(e) => setF({ ...f, program: e.target.value })} placeholder={"18h00 Accueil\n18h30 Louange"} /></Field>
      <Field label="Vidéo YouTube (facultatif)" hint="Bande-annonce ou extrait, affiché sur la fiche de l'événement."><Input value={f.videoUrl} onChange={(e) => setF({ ...f, videoUrl: e.target.value })} placeholder="https://www.youtube.com/watch?v=…" maxLength={300} /></Field>
      <div className="space-y-3 rounded-xl border border-line p-4">
        <Segmented label="Participation" value={f.mode} onChange={(mode) => setF({ ...f, mode: mode as Mode, seats: mode === "registration" && f.seats < 1 ? 100 : f.seats, tiers: mode === "tickets" && !f.tiers.length ? [{ name: "Standard", perks: "", presale: 2000, door: 2000, seats: 100 }] : f.tiers })} options={MODES.map(({ value, label }) => ({ value, label }))} />
        <p className="text-[13.5px] text-muted">{MODES.find((m) => m.value === f.mode)!.text}</p>
        {f.mode === "open" ? null : f.mode === "registration" ? <Field label="Nombre de places" className="max-w-44"><Input type="number" min={1} value={f.seats} onChange={(e) => setF({ ...f, seats: +e.target.value || 0 })} /></Field> : (
          <>
            {f.tiers.map((t, i) => (
              <div key={t.id ?? i} className="grid grid-cols-2 gap-3 rounded-lg bg-mist p-3 sm:grid-cols-[1.3fr_1fr_1fr_0.8fr_auto]">
                <Field label="Billet"><Input value={t.name} onChange={(e) => setTier(i, { name: e.target.value })} maxLength={40} /></Field>
                <Field label="Prévente (FCFA)"><Input type="number" min={0} value={t.presale} onChange={(e) => setTier(i, { presale: +e.target.value || 0 })} /></Field>
                <Field label="Sur place (FCFA)"><Input type="number" min={0} value={t.door} onChange={(e) => setTier(i, { door: +e.target.value || 0 })} /></Field>
                <Field label="Places"><Input type="number" min={1} value={t.seats} onChange={(e) => setTier(i, { seats: +e.target.value || 0 })} /></Field>
                <IconButton label="Retirer ce billet" className="self-end" onClick={() => setF({ ...f, tiers: f.tiers.filter((_, n) => n !== i) })}><Trash size={16} /></IconButton>
                <Field label="Avantages" className="col-span-2 sm:col-span-5"><Input value={t.perks} onChange={(e) => setTier(i, { perks: e.target.value })} maxLength={120} placeholder="Places assises devant la scène" /></Field>
              </div>
            ))}
            {f.tiers.length < 8 && <Button variant="secondary" size="sm" icon={<Plus size={15} />} onClick={() => setF({ ...f, tiers: [...f.tiers, { name: "", perks: "", presale: 0, door: 0, seats: 50 }] })}>Ajouter un type de billet</Button>}
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4"><Button loading={busy} disabled={!!problem} onClick={save}>{f.id ? "Enregistrer les modifications" : "Publier l'événement"}</Button>{problem && <span className="text-[13.5px] text-muted">{problem}</span>}</div>
    </div>
  );
}

/** Contrôle des entrées par l'équipe : la référence du billet est saisie, ou lue par une douchette (elle écrit dans le champ et valide). */
function CheckIn({ id, onDone }: { id: string; onDone: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [last, setLast] = useState<{ tone: "ok" | "warn" | "danger"; text: string } | null>(null);
  const verify = async () => {
    const ref = code.trim();
    if (!ref || busy) return;
    setBusy(true);
    try {
      const r = await api("POST", `/events/${id}/checkin`, { code: ref });
      const who = r.name ? `${r.name}${r.tierName ? `, ${r.tierName}` : ""}` : "";
      setLast(r.result === "ok" ? { tone: "ok", text: `Entrée validée : ${who}` } : r.result === "deja" ? { tone: "warn", text: `Billet déjà utilisé : ${who}${r.enteredAt ? `, entré le ${dateTime(r.enteredAt)}` : ""}` } : { tone: "danger", text: `Aucun billet ${ref.toUpperCase()} pour cet événement` });
      if (r.result === "ok") { setCode(""); onDone(); }
    } catch (err) { setLast({ tone: "danger", text: (err as Error).message }); } finally { setBusy(false); }
  };
  const tones = { ok: "bg-ok-50 text-ok", warn: "bg-warn-50 text-warn", danger: "bg-danger-50 text-danger" };
  return (
    <div><p className="mb-1.5 font-display font-semibold">Contrôle des entrées</p>
      <form className="flex gap-2" onSubmit={(ev) => { ev.preventDefault(); verify(); }}>
        <Input aria-label="Référence du billet" placeholder="Référence du billet, par exemple CU-AB12CD" value={code} onChange={(ev) => setCode(ev.target.value)} autoCapitalize="characters" autoComplete="off" />
        <Button type="submit" loading={busy} disabled={!code.trim()}>Valider</Button>
      </form>
      <p className="mt-1.5 text-[13px] text-muted">Chaque place a sa référence, imprimée sous le QR code du billet. Une place ne peut être validée qu'une fois.</p>
      {last && <p role="status" className={`mt-2 rounded-xl px-4 py-2.5 text-[14px] font-medium ${tones[last.tone]}`}>{last.text}</p>}
    </div>
  );
}

function Detail({ id, onChanged, onEdit, onClose }: { id: string; onChanged: () => void; onEdit: (f: Form) => void; onClose: () => void }) {
  const { say, ask } = useFeedback();
  const { data: e, error, reload } = useApi(`/events/${id}`);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const act = async (fn: () => Promise<unknown>, done: string, close = false) => { setBusy(true); try { await fn(); say(done); onChanged(); if (close) onClose(); else await reload(); } catch (err) { say((err as Error).message, "danger"); } finally { setBusy(false); } };
  if (error) return <ErrorNote message={error} />;
  if (!e) return <Rows />;
  const c = e.card;
  const toForm = (): Form => ({ id: e.id, title: e.title, category: e.category, imageUrl: e.imageUrl, startsAt: toLocalInput(e.startsAt), durationH: e.durationH, online: e.online, onlineUrl: e.onlineUrl ?? "", country: e.country, city: e.city, place: e.place, description: e.description, program: e.program.join("\n"), organizerName: e.organizerName, seats: e.seats, mode: c.mode, videoUrl: e.videoUrl ?? "", tiers: e.tiers.map((t: any) => ({ id: t.id, name: t.name, perks: t.perks, presale: t.presale, door: t.door, seats: t.seats })) });
  return (
    <div className="space-y-5">
      {e.imageUrl && <img src={e.imageUrl} alt="" className="aspect-[16/8] w-full rounded-xl object-cover" />}
      <div><div className="mb-1.5 flex flex-wrap gap-1.5"><ContentStatus status={e.status} /><Badge>{e.category}</Badge><Badge>{MODE_LABEL[c.mode]}</Badge>{c.featured && <Badge tone="brand"><Star size={12} weight="fill" />À la une jusqu'au {day(e.featuredUntil)}</Badge>}{c.ended && <Badge>Terminé</Badge>}</div>
        <h3 className="font-display text-[21px] leading-snug font-semibold">{e.title}</h3>
        <p className="text-[14px] text-muted">{dateTime(e.startsAt)}, {e.online ? `en ligne (${e.place})` : `${e.place}, ${e.city}`}</p>
        <p className="text-[14px] text-muted">Par {e.organizer ? <Link className="font-semibold text-brand-700 underline" href={`/admin/membres/${e.organizer.id}`}>{e.organizer.name}</Link> : <strong className="font-semibold text-ink">{e.organizerName}</strong>}{e.organizer ? "" : " (événement officiel)"}</p></div>
      {e.status === "PENDING" && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">
          <p className="font-display font-semibold">Cet événement attend votre relecture</p>
          {refusing ? <><Field label="Motif du refus, envoyé à l'organisateur" className="mt-3"><Textarea autoFocus value={reason} onChange={(ev) => setReason(ev.target.value)} maxLength={300} /></Field><div className="mt-3 flex justify-end gap-2"><Button variant="secondary" onClick={() => setRefusing(false)}>Annuler</Button><Button variant="danger" loading={busy} disabled={reason.trim().length < 5} onClick={() => act(() => api("POST", `/events/${id}/review`, { approve: false, reason: reason.trim() }), "Événement refusé. L'organisateur reçoit le motif.", true)}>Refuser</Button></div></>
            : <div className="mt-3 flex gap-2"><Button loading={busy} onClick={() => act(() => api("POST", `/events/${id}/review`, { approve: true }), "Événement publié. L'organisateur est prévenu.")}>Publier</Button><Button variant="secondary" onClick={() => setRefusing(true)}>Refuser</Button></div>}
        </div>
      )}
      {e.rejectReason && <p className="rounded-xl bg-danger-50 px-4 py-3 text-[14px] text-danger">Motif du refus : {e.rejectReason}</p>}
      <p className="text-[14.5px] whitespace-pre-wrap">{e.description}</p>
      {e.videoUrl && <p className="text-[14px]"><span className="text-muted">Vidéo : </span><a className="font-semibold break-all text-brand-700 underline" href={e.videoUrl} target="_blank" rel="noreferrer">{e.videoUrl}</a></p>}
      {e.program.length > 0 && <ul className="list-disc space-y-0.5 pl-5 text-[14px] text-muted">{e.program.map((p: string, i: number) => <li key={i}>{p}</li>)}</ul>}
      <dl className="rounded-xl border border-line px-4 py-1">
        <Info label="Participation">{MODE_LABEL[c.mode]}</Info>
        {c.mode !== "open" && <Info label="Places réservées"><span className="tnum">{num(e.taken)} sur {num(e.seats)}</span></Info>}
        {e.tiers.map((t: any) => <Info key={t.id} label={`Billet ${t.name}`}><span className="tnum">{fcfa(t.presale)}{t.door !== t.presale ? `, puis ${fcfa(t.door)}` : ""} · {t.taken}/{t.seats}</span></Info>)}
        {e.tiers.length === 0 && <Info label="Tarif">{c.mode === "open" ? "Gratuit, sans inscription" : "Gratuit"}</Info>}
        <Info label="Recette de l'organisateur"><span className="tnum">{fcfa(e.sales.organizerRevenue)}</span></Info>
        <Info label="Frais de service CoeurUni"><span className="tnum">{fcfa(e.sales.fees)}</span></Info>
        <Info label="Entrées validées"><span className="tnum">{num(e.sales.entered)} sur {num(e.sales.seats)}</span></Info>
        <Info label="Vues de la fiche"><span className="tnum">{num(e.views)}</span></Info>
      </dl>
      {e.status === "PUBLISHED" && c.mode !== "open" && e.sales.seats > 0 && <CheckIn id={id} onDone={reload} />}
      {e.orders.length > 0 && (
        <div><p className="mb-1.5 font-display font-semibold">Réservations</p>
          <ul className="divide-y divide-line/70 rounded-xl border border-line text-[14px]">{e.orders.slice(0, 50).map((o: any) => <li key={o.id} className="flex items-center justify-between gap-3 px-4 py-2"><span className="min-w-0"><Link href={`/admin/membres/${o.user.id}`} className="font-medium hover:underline">{o.user.name}</Link><span className="block text-[13px] text-muted">{o.qty} × {o.tierName ?? "Entrée libre"}, {o.code}</span></span><span className="flex items-center gap-2">{o.status === "REFUNDED" && <Badge>Remboursé</Badge>}<span className="tnum font-semibold">{o.total ? fcfa(o.total) : "Gratuit"}</span></span></li>)}</ul></div>
      )}
      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
        <Button variant="secondary" icon={<PencilSimple size={16} />} onClick={() => onEdit(toForm())}>Modifier</Button>
        {e.status === "PUBLISHED" && !c.ended && <Button variant="secondary" icon={<Star size={16} />} loading={busy} onClick={() => act(() => api("POST", `/events/${id}/feature`, { days: c.featured ? 0 : 7 }), c.featured ? "Événement retiré de la une." : "Événement mis à la une pour 7 jours.")}>{c.featured ? "Retirer de la une" : "Mettre à la une 7 jours"}</Button>}
        {e.status === "PUBLISHED" && !c.ended && <Button variant="dangerSoft" onClick={() => ask({ title: "Annuler cet événement ?", text: `Les ${num(e.sales.orders)} réservations sont annulées, chaque participant est prévenu par e-mail et les billets payés passent « à rembourser ». Le remboursement lui-même se fait chez votre prestataire de paiement.`, confirm: "Annuler l'événement", danger: true, run: async () => { await api("POST", `/events/${id}/cancel`); onChanged(); await reload(); }, done: "Événement annulé." })}>Annuler l'événement</Button>}
        {e.orders.length === 0 && <Button variant="dangerSoft" className="ml-auto" icon={<Trash size={16} />} onClick={() => ask({ title: "Supprimer cet événement ?", confirm: "Supprimer", danger: true, run: async () => { await api("DELETE", `/events/${id}`); onChanged(); onClose(); }, done: "Événement supprimé." })}>Supprimer</Button>}
      </div>
    </div>
  );
}

function Events() {
  const { refreshTodo, todo } = useAdmin();
  const s = useSettings();
  const [f, setF] = useState({ status: "", when: "", q: "", page: 1 });
  useEffect(() => { const st = new URLSearchParams(location.search).get("status"); if (st) setF((x) => ({ ...x, status: st })); }, []);
  const { data, error, loading, reload } = useApi<{ total: number; items: any[] }>(`/events${qs(f)}`);
  const [open, setOpen] = useState<string | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const changed = () => { reload(); refreshTodo(); };
  const blank = (): Form => ({ title: "", category: s?.lists.eventCategories[0] ?? "", imageUrl: null, startsAt: "", durationH: 3, online: false, onlineUrl: "", country: Object.keys(s?.countries ?? {})[0] ?? "", city: (Object.values(s?.countries ?? {})[0] as string[] | undefined)?.[0] ?? "", place: "", description: "", program: "", organizerName: "CoeurUni", seats: 100, mode: "registration", videoUrl: "", tiers: [] });
  const cols: Col<any>[] = [
    { head: "Événement", cell: (e) => <div className="flex items-center gap-3">{e.imageUrl ? <img src={e.imageUrl} alt="" loading="lazy" className="h-11 w-16 shrink-0 rounded-md object-cover" /> : <span className="h-11 w-16 shrink-0 rounded-md bg-mist" />}<div className="min-w-0"><p className="max-w-[40ch] truncate font-semibold">{e.title}</p><p className="text-[13px] text-muted">{e.organizer ? e.organizer.name : `${e.organizerName} (officiel)`}{e.organizer?.pro ? " · Pro" : ""}</p></div></div> },
    { head: "Date", cell: (e) => <span className="whitespace-nowrap text-muted">{dateTime(e.startsAt)}</span> },
    { head: "Catégorie", cell: (e) => <span className="block max-w-[22ch] truncate text-muted" title={e.category}>{e.category}</span> },
    { head: "Lieu", cell: (e) => <span className="text-muted">{e.online ? "En ligne" : e.city}</span> },
    { head: "Places", align: "right", cell: (e) => e.mode === "open" ? <span className="text-muted">Entrée libre</span> : `${num(e.taken)} / ${num(e.seats)}` },
    { head: "Prix", align: "right", cell: (e) => e.free ? "Gratuit" : `dès ${fcfa(e.fromPrice)}` },
    { head: "État", cell: (e) => <div className="flex gap-1"><ContentStatus status={e.status} />{e.featured && <Badge tone="brand">À la une</Badge>}</div> },
  ];
  return (
    <>
      <PageHeader title="Événements" description="Relisez les événements proposés par les membres et publiez ceux de CoeurUni."><Button icon={<Plus size={16} weight="bold" />} onClick={() => setForm(blank())}>Créer un événement officiel</Button></PageHeader>
      <Panel>
        <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <Segmented label="État" value={f.status} onChange={(status) => setF({ ...f, status, page: 1 })} options={[{ value: "", label: "Tous" }, { value: "PENDING", label: "À relire", count: todo.events }, { value: "PUBLISHED", label: "Publiés" }, { value: "REJECTED", label: "Refusés" }, { value: "CANCELLED", label: "Annulés" }]} />
          <Select aria-label="Période" value={f.when} onChange={(e) => setF({ ...f, when: e.target.value, page: 1 })} className="w-auto"><option value="">Passés et à venir</option><option value="upcoming">À venir</option><option value="past">Passés</option></Select>
          <div className="ml-auto"><Search value={f.q} onChange={(q) => setF({ ...f, q, page: 1 })} placeholder="Titre, organisateur, ville" /></div>
        </div>
        <Table cols={cols} rows={data?.items} loading={loading} error={error} retry={reload} onRow={(e) => setOpen(e.id)} empty={<Empty icon={<CalendarStar size={24} />} title={f.status === "PENDING" ? "Aucun événement à relire" : "Aucun événement"} />} />
        {data && <Pager page={f.page} size={25} total={data.total} onPage={(page) => setF({ ...f, page })} />}
      </Panel>
      <Drawer wide open={!!open && !form} onClose={() => setOpen(null)} title="Événement">{open && <Detail id={open} onChanged={changed} onClose={() => setOpen(null)} onEdit={setForm} />}</Drawer>
      <Drawer wide open={!!form} onClose={() => setForm(null)} title={form?.id ? "Modifier l'événement" : "Nouvel événement officiel"} subtitle={form?.id ? undefined : "Publié directement, sans relecture."}>{form && <EventForm key={form.id ?? "new"} initial={form} onDone={() => { setForm(null); changed(); }} />}</Drawer>
    </>
  );
}
export default function Page() { return <Guard perms={["events"]}><Events /></Guard>; }
