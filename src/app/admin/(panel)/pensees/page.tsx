"use client";
import { CaretLeft, CaretRight, Copy, DownloadSimple, Eraser, FileArrowUp, UploadSimple } from "@phosphor-icons/react";
import { useMemo, useRef, useState } from "react";
import { Guard } from "@/components/shell";
import { Badge, Button, Drawer, ErrorNote, Field, IconButton, Input, Modal, PageHeader, Panel, PanelHead, Rows, Select, Switch, Textarea, useFeedback } from "@/components/ui";
import { api, useApi } from "@/lib/api";
import { cx, dayLong, isoDay, num } from "@/lib/format";
import { TEMPLATE, parseThoughts, type Line } from "@/lib/thoughts";

type Thought = { day: string; ref: string; verse: string; text: string; author: string; published: boolean };
const MONTHS = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
const pad = (n: number) => String(n).padStart(2, "0");
const daysIn = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const shift = (day: string, by: number) => new Date(new Date(`${day}T00:00:00Z`).getTime() + by * 864e5).toISOString().slice(0, 10);
const EMPTY = { ref: "", verse: "", text: "", author: "Méditation du jour", published: true };

function Editor({ day, existing, onSaved, onMove }: { day: string; existing?: Thought; onSaved: () => Promise<void>; onMove: (day: string | null) => void }) {
  const { say, ask } = useFeedback();
  const [f, setF] = useState(existing ? { ref: existing.ref, verse: existing.verse, text: existing.text, author: existing.author, published: existing.published } : EMPTY);
  const [busy, setBusy] = useState(false);
  const ok = f.ref.trim().length >= 2 && f.verse.trim().length >= 5 && f.text.trim().length >= 5;
  const save = async (next: boolean) => {
    setBusy(true);
    try { await api("PUT", `/thoughts/${day}`, f); await onSaved(); say(`Pensée du ${dayLong(day)} enregistrée.`); onMove(next ? shift(day, 1) : null); }
    catch (e) { say((e as Error).message, "danger"); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-brand-900 px-6 py-6 text-white">
        <p className="text-[13px] text-[#cdbfe8]">Aperçu dans l'application</p>
        <p className="mt-2 font-verse text-[23px] leading-snug italic">{f.verse.trim() ? `« ${f.verse.trim()} »` : "Le verset apparaîtra ici."}</p>
        <p className="mt-2 text-[13.5px] font-semibold text-[#ddcef4]">{f.ref || "Référence"}</p>
        {f.text.trim() && <p className="mt-3 border-t border-white/15 pt-3 text-[14.5px] leading-relaxed text-[#eee6fa]">{f.text}</p>}
      </div>
      <Field label="Référence biblique"><Input autoFocus value={f.ref} onChange={(e) => setF({ ...f, ref: e.target.value })} placeholder="Psaume 37, 4" maxLength={80} /></Field>
      <Field label="Verset" hint={`${f.verse.length} / 600`}><Textarea value={f.verse} onChange={(e) => setF({ ...f, verse: e.target.value })} maxLength={600} className="min-h-20" /></Field>
      <Field label="Méditation" hint={`${f.text.length} / 1 200`}><Textarea value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} maxLength={1200} className="min-h-32" /></Field>
      <Field label="Signature"><Input value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} maxLength={80} /></Field>
      <Switch label="Publiée" hint="Décochée, la pensée reste en brouillon : les membres voient la dernière pensée publiée." checked={f.published} onChange={(published) => setF({ ...f, published })} />
      <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4">
        <Button loading={busy} disabled={!ok} onClick={() => save(true)}>Enregistrer et passer au lendemain</Button>
        <Button variant="secondary" disabled={!ok || busy} onClick={() => save(false)}>Enregistrer</Button>
        {existing && <Button variant="dangerSoft" className="ml-auto" onClick={() => ask({ title: "Supprimer cette pensée ?", text: `Le ${dayLong(day)} redeviendra un jour vide.`, confirm: "Supprimer", danger: true, run: async () => { await api("DELETE", `/thoughts/${day}`); await onSaved(); onMove(null); }, done: "Pensée supprimée." })}>Supprimer</Button>}
      </div>
    </div>
  );
}

function Import({ year, onDone }: { year: number; onDone: () => void }) {
  const { say } = useFeedback();
  const [raw, setRaw] = useState("");
  const [start, setStart] = useState(`${year}-01-01`);
  const [onlyEmpty, setOnlyEmpty] = useState(true);
  const [overwrite, setOverwrite] = useState(false);
  const [plan, setPlan] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const parsed = useMemo(() => (raw.trim() ? parseThoughts(raw) : null), [raw]);
  const bad = parsed?.lines.filter((l) => l.error) ?? [];
  const undated = parsed ? parsed.lines.length - parsed.dated : 0;
  const body = (dryRun: boolean) => ({ items: parsed!.lines.map(({ day, ref, verse, text, author }: Line) => ({ day, ref, verse, text, ...(author ? { author } : {}) })), startDay: start, onlyEmpty, overwrite, dryRun });
  const send = async (dryRun: boolean) => {
    setBusy(true); setError(null);
    try {
      const r = await api("POST", "/thoughts/bulk", body(dryRun));
      if (dryRun) setPlan(r); else { say(`${num(r.created)} pensée${r.created > 1 ? "s" : ""} ajoutée${r.created > 1 ? "s" : ""}${r.updated ? `, ${num(r.updated)} remplacée${r.updated > 1 ? "s" : ""}` : ""}.`); onDone(); }
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  };
  const read = async (f?: File) => { if (f) { setRaw(await f.text()); setPlan(null); } };
  const template = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + TEMPLATE], { type: "text/csv;charset=utf-8" })); a.download = "modele-pensees-du-jour.csv"; a.click(); URL.revokeObjectURL(a.href); };
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPlan(null); };

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-mist px-4 py-3 text-[14px] leading-relaxed text-muted">
        <p><strong className="font-semibold text-ink">Une pensée par ligne</strong>, dans cet ordre : référence, verset, méditation, puis l'auteur si vous le souhaitez. Vous pouvez ajouter la date en première colonne (2027-01-01 ou 01/01/2027).</p>
        <p className="mt-1">Le plus simple : préparez les 365 lignes dans Excel ou Google Sheets, sélectionnez-les, copiez, puis collez ci-dessous.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={file} type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" hidden onChange={(e) => read(e.target.files?.[0])} />
        <Button variant="secondary" size="sm" icon={<FileArrowUp size={15} />} onClick={() => file.current?.click()}>Choisir un fichier CSV</Button>
        <Button variant="ghost" size="sm" icon={<DownloadSimple size={15} />} onClick={template}>Télécharger le modèle</Button>
      </div>
      <Field label="Pensées à importer" hint={parsed ? `${num(parsed.lines.length)} ligne${parsed.lines.length > 1 ? "s" : ""} lue${parsed.lines.length > 1 ? "s" : ""} (séparateur : ${parsed.separator}), dont ${num(parsed.dated)} avec une date.` : "400 lignes au plus par import."}>
        <Textarea value={raw} onChange={(e) => reset(setRaw)(e.target.value)} placeholder={"Psaume 23, 1\tL'Éternel est mon berger…\tCommencer la journée en se rappelant qui conduit."} className="min-h-40 font-mono text-[13px] whitespace-pre" spellCheck={false} />
      </Field>
      {bad.length > 0 && (
        <div role="alert" className="rounded-xl border border-danger/25 bg-danger-50 px-4 py-3 text-[14px] text-danger">
          <p className="font-semibold">{num(bad.length)} ligne{bad.length > 1 ? "s" : ""} à corriger avant l'import</p>
          <ul className="mt-1 max-h-32 list-disc space-y-0.5 overflow-y-auto pl-5">{bad.slice(0, 30).map((l) => <li key={l.line}>Ligne {l.line} : {l.error}</li>)}</ul>
        </div>
      )}
      {parsed && parsed.lines.length > 400 && <ErrorNote message="Un import contient 400 lignes au plus. Importez en deux fois." />}
      <div className="space-y-3 rounded-xl border border-line p-4">
        {undated > 0 && <Field label={`Date de la première des ${num(undated)} lignes sans date`} hint="Les suivantes se posent un jour après l'autre."><Input type="date" value={start} onChange={(e) => reset(setStart)(e.target.value)} className="max-w-52" /></Field>}
        {undated > 0 && <Switch label="Sauter les jours déjà remplis" hint="Les lignes sans date ne se posent que sur les jours vides : idéal pour compléter une année." checked={onlyEmpty} onChange={reset(setOnlyEmpty)} />}
        <Switch label="Remplacer les pensées existantes" hint="Si une ligne tombe sur un jour déjà rempli, elle remplace l'ancienne pensée. Sinon, elle est ignorée." checked={overwrite} onChange={reset(setOverwrite)} />
      </div>
      {error && <ErrorNote message={error} />}
      {plan && (
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-4">
          <p className="font-display text-[16px] font-semibold">Voici ce qui sera fait</p>
          <p className="mt-1 text-[14.5px]"><strong>{num(plan.created)}</strong> pensée{plan.created > 1 ? "s" : ""} ajoutée{plan.created > 1 ? "s" : ""}, <strong>{num(plan.updated)}</strong> remplacée{plan.updated > 1 ? "s" : ""}, <strong>{num(plan.skipped)}</strong> ignorée{plan.skipped > 1 ? "s" : ""} (jour déjà rempli).</p>
          <p className="text-[13.5px] text-muted">Du {dayLong(plan.firstDay)} au {dayLong(plan.lastDay)}.</p>
          <ul className="scroll-thin mt-3 max-h-48 divide-y divide-brand-100 overflow-y-auto rounded-lg bg-white text-[13.5px]">
            {plan.preview.map((p: any, i: number) => <li key={i} className="flex items-center justify-between gap-3 px-3 py-1.5"><span className="tnum w-24 shrink-0 text-muted">{p.day}</span><span className="flex-1 truncate">{p.ref}</span><Badge tone={p.action === "create" ? "ok" : p.action === "update" ? "warn" : "neutral"}>{p.action === "create" ? "Ajoutée" : p.action === "update" ? "Remplace" : "Ignorée"}</Badge></li>)}
          </ul>
        </div>
      )}
      <div className="flex justify-end gap-2 border-t border-line pt-4">
        {!plan ? <Button loading={busy} disabled={!parsed || !parsed.lines.length || bad.length > 0 || parsed.lines.length > 400 || (undated > 0 && !start)} onClick={() => send(true)}>Vérifier avant d'importer</Button>
          : <><Button variant="secondary" onClick={() => setPlan(null)}>Modifier</Button><Button loading={busy} disabled={plan.created + plan.updated === 0} icon={<UploadSimple size={16} />} onClick={() => send(false)}>Importer {num(plan.created + plan.updated)} pensée{plan.created + plan.updated > 1 ? "s" : ""}</Button></>}
      </div>
    </div>
  );
}

function Thoughts() {
  const today = isoDay();
  const { say } = useFeedback();
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth());
  const { data, error, reload } = useApi<{ items: Thought[]; filled: number; days: number; missing: number }>(`/thoughts?year=${year}`);
  const [editing, setEditing] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [copy, setCopy] = useState<{ from: string; overwrite: boolean } | null>(null);
  const [clear, setClear] = useState<{ from: string; to: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const byDay = useMemo(() => new Map((data?.items ?? []).map((t) => [t.day, t])), [data]);
  // Une pensée d'une autre année peut être ouverte par « passer au lendemain » le 31 décembre.
  const move = (d: string | null) => { if (d && +d.slice(0, 4) !== year) setYear(+d.slice(0, 4)); setEditing(d); };
  const nextEmpty = useMemo(() => { if (!data) return null; for (let d = today > `${year}-01-01` && today.startsWith(String(year)) ? today : `${year}-01-01`; d.startsWith(String(year)); d = shift(d, 1)) if (!byDay.has(d)) return d; return null; }, [data, byDay, year, today]);
  const upcomingGap = useMemo(() => { if (!data || !today.startsWith(String(year))) return null; let n = 0; for (let d = today; d.startsWith(String(year)) && byDay.get(d)?.published; d = shift(d, 1)) n++; return n; }, [data, byDay, year, today]);
  const act = async (fn: () => Promise<string>) => { setBusy(true); try { say(await fn()); await reload(); return true; } catch (e) { say((e as Error).message, "danger"); return false; } finally { setBusy(false); } };

  return (
    <>
      <PageHeader title="Pensées du jour" description="Chaque matin, les membres reçoivent un verset et une méditation. Remplissez l'année en une fois, ou jour par jour.">
        <Button variant="secondary" icon={<Copy size={16} />} onClick={() => setCopy({ from: String(year - 1), overwrite: false })}>Reprendre une année</Button>
        <Button icon={<UploadSimple size={16} />} onClick={() => setImporting(true)}>Importer en lot</Button>
      </PageHeader>
      {error && <ErrorNote message={error} retry={reload} />}

      <Panel className="mb-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div className="flex items-center gap-1">
            <IconButton label="Année précédente" onClick={() => setYear(year - 1)}><CaretLeft size={18} /></IconButton>
            <span className="tnum w-16 text-center font-display text-[22px] font-semibold">{year}</span>
            <IconButton label="Année suivante" onClick={() => setYear(year + 1)}><CaretRight size={18} /></IconButton>
          </div>
          {data && (
            <div className="flex flex-1 flex-wrap items-center justify-end gap-x-6 gap-y-2">
              <div className="min-w-56 flex-1 sm:max-w-sm">
                <div className="mb-1 flex justify-between text-[13.5px]"><span className="font-semibold">{num(data.filled)} jours remplis sur {data.days}</span><span className="text-muted">{data.missing ? `${num(data.missing)} à écrire` : "Année complète"}</span></div>
                <div className="h-2 rounded-full bg-[#efeaf6]" role="progressbar" aria-valuenow={data.filled} aria-valuemax={data.days} aria-label="Jours remplis"><div className="h-2 rounded-full bg-brand-500 transition-[width] duration-500" style={{ width: `${(data.filled / data.days) * 100}%` }} /></div>
              </div>
              {nextEmpty && <Button variant="secondary" size="sm" onClick={() => setEditing(nextEmpty)}>Écrire le prochain jour vide</Button>}
            </div>
          )}
        </div>
        {upcomingGap !== null && upcomingGap < 7 && <p className="border-b border-line bg-warn-50 px-5 py-2.5 text-[14px] font-medium text-warn">{upcomingGap === 0 ? "Aucune pensée n'est programmée pour aujourd'hui : les membres voient la dernière pensée publiée." : `Il reste ${upcomingGap} jour${upcomingGap > 1 ? "s" : ""} de pensées programmées avant un jour vide.`}</p>}
        {!data ? <Rows n={12} /> : (
          <div className="scroll-thin overflow-x-auto px-5 py-5">
            <div className="min-w-[760px] space-y-1.5" role="grid" aria-label={`Calendrier des pensées ${year}`}>
              <div className="flex items-center gap-1.5 pl-24 text-[11px] text-faint" aria-hidden>{Array.from({ length: 31 }, (_, i) => <span key={i} className="tnum w-[19px] shrink-0 text-center">{(i + 1) % 5 === 0 || i === 0 ? i + 1 : ""}</span>)}</div>
              {MONTHS.map((name, m) => (
                <div key={name} role="row" className="flex items-center gap-1.5">
                  <button onClick={() => setMonth(m)} className={cx("w-[88px] shrink-0 rounded-md px-1.5 py-0.5 text-left text-[13.5px] font-medium transition-colors hover:text-brand-700", m === month ? "bg-brand-100 font-semibold text-brand-800" : "text-muted")}>{name}</button>
                  {Array.from({ length: daysIn(year, m) }, (_, i) => {
                    const d = `${year}-${pad(m + 1)}-${pad(i + 1)}`, t = byDay.get(d), past = d < today;
                    return <button key={d} role="gridcell" onClick={() => setEditing(d)} title={`${dayLong(d)}${t ? ` : ${t.ref}${t.published ? "" : " (brouillon)"}` : " : vide"}`} aria-label={`${dayLong(d)}, ${t ? t.ref : "vide"}`}
                      className={cx("h-[19px] w-[19px] shrink-0 rounded-[5px] transition-transform hover:scale-125 focus-visible:scale-125", t ? (t.published ? (past ? "bg-brand-300" : "bg-brand-500") : "border-2 border-dashed border-brand-400 bg-brand-50") : past ? "bg-[#f1eef6]" : "border border-[#d6cfe3] bg-white", d === today && "ring-2 ring-ink ring-offset-2")} />;
                  })}
                </div>
              ))}
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted">
              <li className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-[4px] bg-brand-500" />Programmée</li>
              <li className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-[4px] bg-brand-300" />Déjà parue</li>
              <li className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-[4px] border-2 border-dashed border-brand-400 bg-brand-50" />Brouillon</li>
              <li className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-[4px] border border-[#d6cfe3] bg-white" />Jour vide</li>
              <li className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-[4px] bg-white ring-2 ring-ink" />Aujourd'hui</li>
            </ul>
          </div>
        )}
      </Panel>

      {data && (
        <Panel>
          <PanelHead title={`${MONTHS[month]} ${year}`} description="Cliquez sur un jour pour écrire ou modifier sa pensée." action={<Button variant="dangerSoft" size="sm" icon={<Eraser size={15} />} onClick={() => setClear({ from: `${year}-${pad(month + 1)}-01`, to: `${year}-${pad(month + 1)}-${pad(daysIn(year, month))}` })}>Vider une période</Button>} />
          <ul className="divide-y divide-line/70">
            {Array.from({ length: daysIn(year, month) }, (_, i) => {
              const d = `${year}-${pad(month + 1)}-${pad(i + 1)}`, t = byDay.get(d);
              return (
                <li key={d}><button onClick={() => setEditing(d)} className="flex w-full items-baseline gap-4 px-5 py-2.5 text-left transition-colors hover:bg-brand-50/60">
                  <span className={cx("w-28 shrink-0 text-[13.5px] capitalize", d === today ? "font-bold text-brand-700" : "text-muted")}>{new Date(`${d}T00:00:00Z`).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })}</span>
                  {t ? <span className="min-w-0 flex-1"><span className="font-semibold">{t.ref}</span>{!t.published && <Badge tone="warn" className="ml-2">Brouillon</Badge>}<span className="block truncate font-verse text-[16px] text-muted italic">{t.verse}</span></span> : <span className="flex-1 text-[14px] text-faint">Jour vide, cliquez pour écrire</span>}
                </button></li>
              );
            })}
          </ul>
        </Panel>
      )}

      <Drawer open={!!editing} onClose={() => setEditing(null)} title={editing ? dayLong(editing).replace(/^./, (c) => c.toUpperCase()) : ""} subtitle={editing && <span className="flex items-center gap-1"><button className="font-semibold text-brand-700 hover:underline" onClick={() => move(shift(editing, -1))}>Jour précédent</button><span aria-hidden>·</span><button className="font-semibold text-brand-700 hover:underline" onClick={() => move(shift(editing, 1))}>Jour suivant</button></span>}>
        {editing && <Editor key={`${editing}-${byDay.get(editing)?.ref ?? ""}`} day={editing} existing={byDay.get(editing)} onSaved={reload} onMove={move} />}
      </Drawer>
      <Drawer wide open={importing} onClose={() => setImporting(false)} title="Importer des pensées en lot" subtitle="Jusqu'à une année entière en une fois. Rien n'est enregistré avant votre confirmation.">
        {importing && <Import year={year} onDone={() => { setImporting(false); reload(); }} />}
      </Drawer>
      <Modal open={!!copy} onClose={() => setCopy(null)} title={`Reprendre une année dans ${year}`} footer={<><Button variant="secondary" onClick={() => setCopy(null)}>Annuler</Button><Button loading={busy} disabled={!copy || +copy.from === year} onClick={async () => { if (await act(async () => { const r = await api("POST", "/thoughts/copy-year", { from: +copy!.from, to: year, overwrite: copy!.overwrite }); return `${num(r.created)} pensées reprises${r.updated ? `, ${num(r.updated)} remplacées` : ""}${r.skipped ? `, ${num(r.skipped)} ignorées` : ""}.`; })) setCopy(null); }}>Reprendre dans {year}</Button></>}>
        {copy && <div className="space-y-4 text-ink">
          <p className="text-muted">Chaque pensée est recopiée au même jour et au même mois. Pratique pour repartir des textes de l'an dernier, puis les retoucher.</p>
          <Field label="Année à reprendre"><Select value={copy.from} onChange={(e) => setCopy({ ...copy, from: e.target.value })}>{Array.from({ length: 8 }, (_, i) => year - 4 + i).filter((y) => y !== year).map((y) => <option key={y}>{y}</option>)}</Select></Field>
          <Switch label={`Remplacer les pensées déjà écrites en ${year}`} checked={copy.overwrite} onChange={(overwrite) => setCopy({ ...copy, overwrite })} />
        </div>}
      </Modal>
      <Modal open={!!clear} onClose={() => setClear(null)} title="Vider une période" footer={<><Button variant="secondary" onClick={() => setClear(null)}>Annuler</Button><Button variant="danger" loading={busy} disabled={!clear || !clear.from || !clear.to || clear.from > clear.to} onClick={async () => { if (await act(async () => { const r = await api("POST", "/thoughts/clear", clear); return `${num(r.deleted)} pensée${r.deleted > 1 ? "s" : ""} supprimée${r.deleted > 1 ? "s" : ""}.`; })) setClear(null); }}>Supprimer ces pensées</Button></>}>
        {clear && <div className="space-y-4 text-ink">
          <p className="text-muted">Toutes les pensées entre ces deux dates sont supprimées. Cette action est définitive.</p>
          <div className="grid grid-cols-2 gap-3"><Field label="Du"><Input type="date" value={clear.from} onChange={(e) => setClear({ ...clear, from: e.target.value })} /></Field><Field label="Au"><Input type="date" value={clear.to} onChange={(e) => setClear({ ...clear, to: e.target.value })} /></Field></div>
        </div>}
      </Modal>
    </>
  );
}
export default function Page() { return <Guard perms={["content"]}><Thoughts /></Guard>; }
